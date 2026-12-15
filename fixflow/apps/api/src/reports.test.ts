import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import { app } from "./app.js";
import { database } from "./db/index.js";
import { submission } from "./controllers/reports.js";
const origin = "https://shop.example.test";
const context = {
  version: 1,
  path: "/checkout/unknown?debug=sample",
  os: "Linux",
  browser: "Firefox 133",
  timestamp: new Date().toISOString(),
  width: 1280,
  height: 720,
  errors: ["Script error"],
  interactions: ["Place order"],
  failures: [
    { method: "POST", route: "/api/checkout/12345?name=sample", status: 503 },
  ],
};
const body = {
  description: "Payment confirmation never appears",
  consent: true,
  context,
};
it("only accepts explicit consent, fixed classifications and bounded metadata", () => {
  for (const invalid of [
    { ...body, consent: false },
    { ...body, description: "email@example.test" },
    { ...body, headers: {} },
    ...[
      { source: "demomart" },
      { errors: ["unfiltered message"] },
      { interactions: ["private label"] },
      { interactions: Array(9).fill("Link") },
      { failures: [{ ...context.failures[0], body: "ignored" }] },
      { browser: "Chrome 999 extra" },
      { layout: [{ kind: "button", x: 950, y: 20, w: 100, h: 100 }] },
    ].map((changes) => ({ ...body, context: { ...context, ...changes } })),
  ])
    expect(submission.safeParse(invalid).success).toBe(false);
});
describe
  .skipIf(process.env.FIXFLOW_DB_TESTS !== "1")
  .sequential("public reporting", () => {
    let path = "",
      projectId = "";
    afterAll(async () => {
      await database().$disconnect();
    });
    it("only preflights an exact configured origin", async () => {
      const project = await database().project.create({
        data: { name: "Widget checks", origins: [origin] },
      });
      path = "/reports/" + project.widgetKey;
      projectId = project.id;
      const pre = await request(app)
        .options(path)
        .set("Origin", origin)
        .expect(204);
      expect(pre.headers["access-control-allow-origin"]).toBe(origin);
      expect(pre.headers["access-control-allow-credentials"]).toBeUndefined();
      await request(app)
        .options(path)
        .set("Origin", origin + ".invalid")
        .expect(403);
      await request(app).post(path).send(body).expect(403);
      await request(app)
        .post(path)
        .set("Origin", "null")
        .send(body)
        .expect(403);
      await request(app)
        .post(path)
        .set("Origin", "http://shop.example.test")
        .send(body)
        .expect(403);
    });
    it("rejects oversized, unknown and unapproved submissions without writing a ticket", async () => {
      await request(app)
        .post(path)
        .set("Origin", origin)
        .send({ ...body, projectId })
        .expect(400);
      await request(app)
        .post(path)
        .set("Origin", origin)
        .send({ ...body, consent: false })
        .expect(400);
      await request(app)
        .post(path)
        .set("Origin", origin)
        .send({ ...body, description: "a".repeat(17000) })
        .expect(413);
      expect(await database().bug.count({ where: { projectId } })).toBe(0);
    });
    it("creates an anonymous ticket with sanitized evidence and returns only acknowledgement", async () => {
      await request(app)
        .post(path)
        .set("Origin", origin)
        .send(body)
        .expect(201, { accepted: true });
      const report = await database().bug.findFirstOrThrow({
        where: { projectId },
        include: { context: true, history: true },
      });
      expect(report.context?.evidence).toMatchObject({
        path: "/checkout/:id",
        failures: [{ method: "POST", route: "/api/checkout/:id", status: 503 }],
      });
      expect(report.reporterId).toBeNull();
      expect(report.history).toHaveLength(1);
      await request(app)
        .get("/bugs/" + report.id)
        .expect(401);
      await request(app).get(path).expect(404);
      await database().project.update({
        where: { id: projectId },
        data: { origins: [] },
      });
      await request(app)
        .post(path)
        .set("Origin", origin)
        .send(body)
        .expect(403);
    });
    it("bounds public submissions by client IP", async () => {
      let status = 0;
      for (let i = 0; i < 11 && status !== 429; i++)
        status = (
          await request(app).post(path).set("Origin", origin).send(body)
        ).status;
      expect(status).toBe(429);
    });
  });
