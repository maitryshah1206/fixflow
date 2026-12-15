import { Router } from "express";
import { z } from "zod";
import { Severity, Status, type Prisma } from "@prisma/client";
import { authenticated, HttpError, inSession } from "../middleware/session.js";
import { rateLimit } from "express-rate-limit";
import { analysis } from "@fixflow/shared/analysis";
import { manualSignature, related } from "../services/similarity.js";
import { analysisMode, generate, prepare } from "../services/analysis.js";
import { membership, notFound } from "./projects.js";
const text = z.string().trim().max(3000);
const create = z.strictObject({
  title: z.string().trim().min(1).max(140),
  description: text.min(1),
  severity: z.enum(Severity),
  category: z.string().trim().min(1).max(60).optional(),
  priority: z.number().int().min(1).max(4).optional(),
  assigneeId: z.string().min(1).max(80).nullable().optional(),
  steps: z.array(z.string().trim().min(1).max(300)).max(20).optional(),
  expected: text.optional(),
  actual: text.optional(),
  resolution: text.optional(),
  status: z.enum(Status).optional(),
});
const change = create.partial().refine((v) => Object.keys(v).length > 0);
const person = { select: { id: true, name: true } };
const include = {
  context: { select: { evidence: true } },
  reporter: person,
  assignee: person,
  comments: { include: { author: person }, orderBy: { createdAt: "asc" } },
  history: { orderBy: { createdAt: "asc" } },
} as const;
const done = (status: Status) => status === "Closed" || status === "Resolved";
async function find(tx: Prisma.TransactionClient, userId: string, id: string) {
  const bug = await tx.bug.findFirst({
    where: { id, project: { members: { some: { userId } } } },
    include,
  });
  if (!bug) throw notFound();
  return bug;
}
async function checkAssignment(
  tx: Prisma.TransactionClient,
  projectId: string,
  userId?: string | null,
) {
  if (
    userId &&
    !(await tx.projectMember.count({ where: { projectId, userId } }))
  )
    throw new HttpError(400, "Choose a member of this project.");
}
export const bugs = Router();
bugs.get(
  "/projects/:id/bugs",
  authenticated(async (tx, user, req) => {
    const projectId = String(req.params.id);
    await membership(tx, user.id, projectId);
    const { q, status, severity, page, size } = z
      .strictObject({
        q: z.string().trim().max(140).optional(),
        status: z.enum(Status).optional(),
        severity: z.enum(Severity).optional(),
        page: z.coerce.number().int().positive().max(100000).default(1),
        size: z.coerce.number().int().min(1).max(100).default(50),
      })
      .parse(req.query);
    const where: Prisma.BugWhereInput = { projectId, status, severity };
    if (q)
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    const total = await tx.bug.count({ where });
    const items = await tx.bug.findMany({
      where,
      orderBy: { number: "desc" },
      skip: (page - 1) * size,
      take: size,
      include: {
        assignee: person,
        reporter: person,
        context: { select: { evidence: true } },
      },
    });
    return { items, total, page, size };
  }),
);
bugs.post(
  "/projects/:id/bugs",
  authenticated(async (tx, user, req) => {
    const projectId = String(req.params.id);
    await membership(tx, user.id, projectId);
    const data = create.parse(req.body);
    await checkAssignment(tx, projectId, data.assigneeId);
    return tx.bug.create({
      data: {
        ...data,
        category: data.category ?? "Other",
        steps: data.steps ?? [],
        projectId,
        reporterId: user.id,
        signature: manualSignature(data.title, data.description),
        resolvedAt: data.status && done(data.status) ? new Date() : null,
        history: { create: { event: user.name + " created the issue" } },
      },
      include,
    });
  }, 201),
);
bugs.get(
  "/bugs/:id",
  authenticated(async (tx, user, req) => {
    const b = await find(tx, user.id, String(req.params.id));
    const stored = await tx.aIAnalysis.findUnique({ where: { bugId: b.id } });
    const parsed = analysis.safeParse(stored?.result);
    const mode = analysisMode();
    return {
      ...b,
      ...(await related(tx, b)),
      analysis:
        stored && parsed.success
          ? {
              mode: stored.mode,
              result: parsed.data,
              updatedAt: stored.updatedAt,
            }
          : null,
      analysisMode: mode,
      analysisInput: mode === "openai" ? prepare(b) : undefined,
    };
  }),
);
bugs.patch(
  "/bugs/:id",
  authenticated(async (tx, user, req) => {
    const b = await find(tx, user.id, String(req.params.id));
    const data = change.parse(req.body);
    const edited = ["title", "description", "steps", "expected", "actual"].some(
      (key) => key in data,
    );
    if (edited) await tx.aIAnalysis.deleteMany({ where: { bugId: b.id } });
    await checkAssignment(tx, b.projectId, data.assigneeId);
    const event =
      data.status && data.status !== b.status
        ? "changed status to " +
          data.status.replace(/^In(Progress|Review)$/, "In $1")
        : "edited " +
          Object.keys(data)
            .map((key) => (key === "assigneeId" ? "assignee" : key))
            .join(", ");
    return tx.bug.update({
      where: { id: b.id },
      data: {
        ...data,
        signature:
          edited && !b.context
            ? manualSignature(
                data.title ?? b.title,
                data.description ?? b.description,
              )
            : undefined,
        resolvedAt: data.status
          ? done(data.status)
            ? (b.resolvedAt ?? new Date())
            : null
          : undefined,
        history: { create: { event: user.name + " " + event } },
      },
      include,
    });
  }),
);
bugs.delete(
  "/bugs/:id",
  authenticated(async (tx, user, req) => {
    const b = await find(tx, user.id, String(req.params.id));
    await membership(tx, user.id, b.projectId, true);
    return tx.bug.delete({ where: { id: b.id }, select: { id: true } });
  }),
);
bugs.post(
  "/bugs/:id/comments",
  authenticated(async (tx, user, req) => {
    const b = await find(tx, user.id, String(req.params.id));
    const { body } = z.strictObject({ body: text.min(1) }).parse(req.body);
    return tx.bug.update({
      where: { id: b.id },
      data: {
        comments: { create: { body, authorId: user.id } },
        history: { create: { event: user.name + " added a comment" } },
      },
      include,
    });
  }, 201),
);

const analysisLimit = rateLimit({
  windowMs: 60000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many analysis requests. Try again in a minute." },
});
bugs.post("/bugs/:id/analyze", analysisLimit, async (req, res) => {
  const id = String(req.params.id);
  const source = await inSession(req, res, (tx, user) => find(tx, user.id, id));
  const data = z
    .strictObject({
      mode: z.enum(["mock", "openai"]).default("mock"),
      updatedAt: z.iso.datetime().optional(),
    })
    .parse(req.body ?? {});
  if (
    data.mode === "openai" &&
    data.updatedAt !== source.updatedAt.toISOString()
  )
    throw new HttpError(
      409,
      "Refresh the report and review the current analysis input.",
    );
  const output = await generate(
    id,
    source.projectId,
    prepare(source),
    data.mode === "openai",
  );
  const saved = await inSession(req, res, async (tx, user) => {
    const current = await find(tx, user.id, id);
    if (current.updatedAt.getTime() !== source.updatedAt.getTime())
      throw new HttpError(
        409,
        "Issue changed during analysis. Refresh and retry.",
      );
    return tx.aIAnalysis.upsert({
      where: { bugId: id },
      create: { bugId: id, ...output },
      update: output,
    });
  });
  res.json(saved);
});

function relation(remove: boolean) {
  return authenticated(async (tx, user, req) => {
    const id = String(req.params.id);
    const source = await find(tx, user.id, id);
    const data = remove
      ? { targetId: String(req.params.targetId) }
      : z
          .union([
            z.strictObject({ targetId: z.string().min(1).max(100) }),
            z.strictObject({ number: z.int().positive().max(2147483647) }),
          ])
          .parse(req.body);
    const target = await tx.bug.findFirst({
      where: {
        projectId: source.projectId,
        ...("targetId" in data
          ? { id: data.targetId }
          : { number: data.number }),
      },
    });
    if (!target) throw notFound();
    const targetId = target.id;
    if (id === targetId) throw new HttpError(400, "Choose a different issue.");
    const [fromId, toId] = [id, targetId].sort();
    if (remove) {
      const deleted = await tx.bugRelation.deleteMany({
        where: { fromId, toId },
      });
      if (!deleted.count) throw notFound();
    } else await tx.bugRelation.create({ data: { fromId, toId } });
    const event = user.name + (remove ? " unlinked FIX-" : " linked FIX-");
    await tx.bugActivity.createMany({
      data: [
        { bugId: id, event: event + target.number },
        { bugId: target.id, event: event + source.number },
      ],
    });
    return { linked: !remove };
  });
}
bugs.post("/bugs/:id/relations", relation(false));
bugs.delete("/bugs/:id/relations/:targetId", relation(true));
