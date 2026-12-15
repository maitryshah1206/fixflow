import express, { Router, type RequestHandler } from "express";
import { rateLimit } from "express-rate-limit";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import {
  actions,
  blockTypes,
  browsers,
  messages,
  methods,
  platforms,
  safePath,
  sensitive,
} from "@fixflow/shared/privacy";
import { database } from "../db/index.js";
import { evidenceSignature } from "../services/similarity.js";
const route = z.string().max(240).startsWith("/").transform(safePath);
const coord = z.int().min(0).max(1000);
const block = z
  .strictObject({
    kind: z.enum(blockTypes),
    x: coord,
    y: coord,
    w: coord.min(1),
    h: coord.min(1),
  })
  .refine((b) => b.x + b.w <= 1000 && b.y + b.h <= 1000);
export const submission = z.strictObject({
  consent: z.literal(true),
  description: z
    .string()
    .trim()
    .min(5)
    .max(600)
    .refine((s) => !sensitive(s)),
  context: z.strictObject({
    version: z.literal(1),
    path: route,
    browser: z
      .string()
      .max(15)
      .regex(new RegExp("^(" + browsers.join("|") + ")( [0-9]{1,3})?$")),
    os: z.enum(platforms),
    width: z.int().min(1).max(32768),
    height: z.int().min(1).max(32768),
    timestamp: z.iso.datetime(),
    errors: z.array(z.enum(messages)).max(4),
    interactions: z.array(z.enum(actions)).max(8),
    failures: z
      .array(
        z.strictObject({
          method: z.enum(methods),
          route,
          status: z.union([z.literal(0), z.int().min(400).max(599)]),
        }),
      )
      .max(5),
    layout: z.array(block).min(1).max(48).optional(),
  }),
});
export const publicRoutes = Router();
const widget = fileURLToPath(
  new URL("../../../widget/dist/widget.js", import.meta.url),
);
publicRoutes.get("/widget.js", (_, res) => {
  res.set({
    "Access-Control-Allow-Origin": "*",
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "cross-origin",
  });
  res.sendFile(widget, { maxAge: 60000 }, (error) => {
    if (error && !res.headersSent) res.status(503).end();
  });
});
const limits = {
  windowMs: 60000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Please wait before sending another report." },
};
const ip = rateLimit({ ...limits, limit: 10 });
const preflight = rateLimit({ ...limits, limit: 90 });
const perProject = rateLimit({
  ...limits,
  limit: 60,
  keyGenerator: (_req, res) => String(res.locals.projectId),
});
const allowed: RequestHandler = async (req, res, next) => {
  res.vary("Origin");
  res.set("Cache-Control", "no-store");
  const origin = req.get("Origin");
  const key = z.uuid().safeParse(req.params.key);
  if (!origin || origin === "null" || !key.success) {
    res.sendStatus(403);
    return;
  }
  const project = await database().project.findFirst({
    where: { widgetKey: key.data, origins: { has: origin } },
    select: { id: true },
  });
  if (!project) {
    res.sendStatus(403);
    return;
  }
  res.locals.projectId = project.id;
  res.set({
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  next();
};
const path = "/reports/:key";
publicRoutes.options(path, preflight, allowed, (_, res) => {
  res.status(204).end();
});
publicRoutes.post(
  path,
  ip,
  allowed,
  perProject,
  express.json({ limit: "16kb", inflate: false }),
  async (req, res) => {
    if (!req.is("application/json")) {
      res.sendStatus(415);
      return;
    }
    const parsed = submission.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Check the report and consent." });
      return;
    }
    const { description, context } = parsed.data;
    // Recheck the allowlist and public key at write time, after the body has arrived.
    const created = await database().$transaction(
      async (tx) => {
        const project = await tx.project.findFirst({
          where: {
            id: res.locals.projectId,
            widgetKey: String(req.params.key),
            origins: { has: req.get("Origin")! },
          },
          select: { id: true },
        });
        if (!project) return false;
        await tx.bug.create({
          data: {
            projectId: project.id,
            signature: evidenceSignature(context),
            title: Array.from(description.replace(/\s+/g, " "))
              .slice(0, 100)
              .join(""),
            description,
            severity: "Medium",
            category: context.failures.length
              ? "API"
              : context.errors.length
                ? "JavaScript"
                : "Other",
            steps: [],
            context: {
              create: {
                evidence: {
                  ...context,
                  source:
                    req.get("Origin") ===
                    (process.env.DEMOMART_ORIGIN ||
                      (process.env.NODE_ENV === "production"
                        ? undefined
                        : "http://localhost:5174"))
                      ? "demomart"
                      : "widget",
                },
              },
            },
            history: {
              create: { event: "Widget report submitted with consent" },
            },
          },
          select: { id: true },
        });
        return true;
      },
      { isolationLevel: "Serializable" },
    );
    if (!created) {
      res.sendStatus(403);
      return;
    }
    res.status(201).json({ accepted: true });
  },
);
