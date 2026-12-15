import { Router } from "express";
import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { authenticated, HttpError, profile } from "../middleware/session.js";
import { email } from "./auth.js";
const origin = z
  .string()
  .trim()
  .max(300)
  .transform((raw, ctx) => {
    try {
      const u = new URL(raw);
      if (
        ["http:", "https:"].includes(u.protocol) &&
        !u.username &&
        !u.password &&
        u.pathname === "/" &&
        !u.search &&
        !u.hash &&
        !raw.includes("*")
      )
        return u.origin;
    } catch {
      /* invalid URL */
    }
    ctx.addIssue({
      code: "custom",
      message: "Use an HTTP or HTTPS origin without paths or credentials.",
    });
    return z.NEVER;
  });
const project = z.strictObject({
  name: z.string().trim().min(1).max(100),
  origins: z
    .array(origin)
    .max(30)
    .transform((values) => [...new Set(values)]),
});
const include = {
  members: { select: { role: true, user: { select: profile } } },
  _count: { select: { bugs: true } },
};
export const notFound = () =>
  new HttpError(404, "Resource not found or membership changed.");
export async function membership(
  tx: Prisma.TransactionClient,
  userId: string,
  projectId: string,
  owner = false,
) {
  const member = await tx.projectMember.findUnique({
    where: { userId_projectId: { userId, projectId } },
  });
  if (!member) throw notFound();
  if (owner && member.role !== "Owner")
    throw new HttpError(403, "Only project owners can do that.");
  return member;
}
export const projects = Router();
projects.get(
  "/",
  authenticated(async (tx, user) =>
    tx.project.findMany({
      where: { members: { some: { userId: user.id } } },
      include,
      orderBy: { createdAt: "asc" },
    }),
  ),
);
projects.post(
  "/",
  authenticated(async (tx, user, req) => {
    const data = project.parse({ origins: [], ...req.body });
    return tx.project.create({
      data: {
        ...data,
        members: { create: { userId: user.id, role: "Owner" } },
      },
      include,
    });
  }, 201),
);
projects.get(
  "/:id",
  authenticated(async (tx, user, req) => {
    const id = String(req.params.id);
    await membership(tx, user.id, id);
    return tx.project.findUniqueOrThrow({ where: { id }, include });
  }),
);
projects.patch(
  "/:id",
  authenticated(async (tx, user, req) => {
    const id = String(req.params.id);
    await membership(tx, user.id, id, true);
    const data = project
      .partial()
      .refine((v) => Object.keys(v).length > 0)
      .parse(req.body);
    return tx.project.update({ where: { id }, data, include });
  }),
);
projects.post(
  "/:id/key",
  authenticated(async (tx, user, req) => {
    const id = String(req.params.id);
    await membership(tx, user.id, id, true);
    return tx.project.update({
      where: { id },
      data: { widgetKey: randomUUID() },
      include,
    });
  }),
);
projects.delete(
  "/:id",
  authenticated(async (tx, user, req) => {
    const id = String(req.params.id);
    await membership(tx, user.id, id, true);
    return tx.project.delete({ where: { id }, select: { id: true } });
  }),
);
projects.post(
  "/:id/members",
  authenticated(async (tx, user, req) => {
    const projectId = String(req.params.id);
    await membership(tx, user.id, projectId, true);
    const data = z.strictObject({ email }).parse(req.body);
    const target = await tx.user.findFirst({
      where: { email: data.email, passwordHash: { not: null } },
      select: { id: true },
    });
    if (!target) throw new HttpError(404, "Ask this person to register first.");
    return tx.projectMember.create({ data: { projectId, userId: target.id } });
  }, 201),
);
projects.delete(
  "/:id/members/:uid",
  authenticated(async (tx, user, req) => {
    const projectId = String(req.params.id),
      userId = String(req.params.uid);
    await membership(tx, user.id, projectId, true);
    const result = await tx.projectMember.deleteMany({
      where: { projectId, userId, role: "Member" },
    });
    if (!result.count)
      throw new HttpError(409, "Only an existing non-owner can be removed.");
    await tx.bug.updateMany({
      where: { projectId, assigneeId: userId },
      data: { assigneeId: null },
    });
    return result;
  }),
);

// Only server-marked DemoMart reports are eligible. Recompute the reviewed
// snapshot inside the same serializable transaction as the deletion.
function demoReset(commit: boolean) {
  return authenticated(async (tx, user, req) => {
    const projectId = String(req.params.id);
    await membership(tx, user.id, projectId, true);
    const where: Prisma.BugWhereInput = {
      projectId,
      reporterId: null,
      context: { is: { evidence: { path: ["source"], equals: "demomart" } } },
    };
    const items = await tx.bug.findMany({
      where,
      select: { id: true, number: true, title: true, updatedAt: true },
      orderBy: { number: "desc" },
    });
    const revision = createHash("sha256")
      .update(JSON.stringify([projectId, items]))
      .digest("hex");
    if (!commit) return { items, revision };
    const body = z
      .strictObject({
        confirm: z.literal(true),
        revision: z.string().length(64),
      })
      .parse(req.body);
    if (body.revision !== revision)
      throw new HttpError(
        409,
        "Demo reports changed. Review the updated list before resetting.",
      );
    if (!items.length) return { count: 0 };
    return tx.bug.deleteMany({
      where: { ...where, id: { in: items.map((item) => item.id) } },
    });
  });
}
projects.get("/:id/demo-reports", demoReset(false));
projects.post("/:id/demo-reset", demoReset(true));
