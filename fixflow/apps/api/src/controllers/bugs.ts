import { Router } from "express";
import { z } from "zod";
import { Severity, Status, type Prisma } from "@prisma/client";
import { authenticated, HttpError } from "../middleware/session.js";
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
        resolvedAt: data.status && done(data.status) ? new Date() : null,
        history: { create: { event: user.name + " created the issue" } },
      },
      include,
    });
  }, 201),
);
bugs.get(
  "/bugs/:id",
  authenticated(async (tx, user, req) =>
    find(tx, user.id, String(req.params.id)),
  ),
);
bugs.patch(
  "/bugs/:id",
  authenticated(async (tx, user, req) => {
    const b = await find(tx, user.id, String(req.params.id));
    const data = change.parse(req.body);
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
