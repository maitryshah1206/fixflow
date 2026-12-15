import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { app } from "./app.js";
import { database } from "./db/index.js";
const headers = {
  Origin: process.env.WEB_ORIGIN || "http://localhost:5173",
  "X-FixFlow": "1",
};
const owner = request.agent(app),
  member = request.agent(app);
const account = (name: string) => ({
  name,
  email: randomUUID() + "@example.test",
  password: "test-only-password",
});
const a = account("Alex"),
  b = account("Lee");
let project = "",
  bug = "",
  uid = "";
describe
  .skipIf(process.env.FIXFLOW_DB_TESTS !== "1")
  .sequential("isolated PostgreSQL workspace", () => {
    afterAll(async () => {
      await database().$disconnect();
    });
    it("checks request origin and credentials, stores a hash and sends an HTTP-only cookie", async () => {
      await owner
        .post("/auth/register")
        .set(headers)
        .set("Origin", "https://untrusted.invalid")
        .send(a)
        .expect(403);
      await owner
        .post("/auth/register")
        .set(headers)
        .send({ ...a, password: "x" })
        .expect(400);
      const res = await owner
        .post("/auth/register")
        .set(headers)
        .send(a)
        .expect(201);
      expect(res.headers["set-cookie"][0]).toMatch(/HttpOnly.*SameSite=Lax/);
      expect(res.body.passwordHash).toBeUndefined();
      const user = await database().user.findUniqueOrThrow({
        where: { id: res.body.id },
      });
      expect(user.passwordHash).toMatch(/^s1:/);
      expect(user.passwordHash).not.toContain(a.password);
      await owner.get("/auth/me").expect(200);
      await owner
        .post("/auth/register")
        .set(headers)
        .send({ ...a, email: a.email.toUpperCase() })
        .expect(409);
      await member
        .post("/auth/login")
        .set(headers)
        .send({ email: a.email, password: "wrong-password" })
        .expect(401);
      uid = (
        await member.post("/auth/register").set(headers).send(b).expect(201)
      ).body.id;
    });
    it("limits project settings to the owner and rejects invalid origins", async () => {
      const p = (
        await owner
          .post("/projects")
          .set(headers)
          .send({ name: "Store" })
          .expect(201)
      ).body;
      project = "/projects/" + p.id;
      await owner
        .patch(project)
        .set(headers)
        .send({ origins: ["https://example.test/cart"] })
        .expect(400);
      const updated = await owner
        .patch(project)
        .set(headers)
        .send({ name: "Shop", origins: ["https://example.test/"] })
        .expect(200);
      expect(updated.body.origins).toEqual(["https://example.test"]);
      expect((await member.get("/projects")).body).toEqual([]);
      await member.get(project).expect(404);
      await member.get(project + "/bugs").expect(404);
      await request(app)
        .get(project)
        .set("X-Project-Key", p.widgetKey)
        .expect(401);
      expect(
        (
          await owner
            .post(project + "/key")
            .set(headers)
            .expect(200)
        ).body.widgetKey,
      ).not.toEqual(p.widgetKey);
    });
    it("persists reports and validates membership before assignment and updates", async () => {
      const body = {
        title: "Submit fails",
        description: "Cannot place order",
        severity: "High",
      };
      await owner
        .post(project + "/bugs")
        .set(headers)
        .send({ ...body, assigneeId: uid })
        .expect(400);
      const r = await owner
        .post(project + "/bugs")
        .set(headers)
        .send(body)
        .expect(201);
      bug = "/bugs/" + r.body.id;
      await member.get(bug).expect(404);
      await member
        .patch(bug)
        .set(headers)
        .send({ status: "Closed" })
        .expect(404);
      await member.delete(bug).set(headers).expect(404);
      await owner
        .post(project + "/members")
        .set(headers)
        .send({ email: b.email })
        .expect(201);
      await member
        .patch(project)
        .set(headers)
        .send({ name: "Rename" })
        .expect(403);
      await member.delete(project).set(headers).expect(403);
      await member
        .post(project + "/key")
        .set(headers)
        .expect(403);
      await member.delete(bug).set(headers).expect(403);
      await member
        .patch(bug)
        .set(headers)
        .send({ projectId: "other" })
        .expect(400);
      await member
        .patch(bug)
        .set(headers)
        .send({ assigneeId: uid, status: "Resolved", resolution: "Fixed" })
        .expect(200);
      await member
        .post(bug + "/comments")
        .set(headers)
        .send({ body: "Retested" })
        .expect(201);
      const data = (await owner.get(bug).expect(200)).body;
      expect(data.comments[0].body).toBe("Retested");
      expect(data.history).toHaveLength(3);
      expect(data.resolvedAt).toBeTruthy();
      expect(
        (
          await owner.get(
            project + "/bugs?severity=High&status=Resolved&size=1",
          )
        ).body.total,
      ).toBe(1);
      expect(
        (await owner.patch(bug).set(headers).send({ status: "Reopened" })).body
          .resolvedAt,
      ).toBeNull();
    });
    it("revokes removed members and cascades issue deletion", async () => {
      await owner
        .delete(project + "/members/" + uid)
        .set(headers)
        .expect(200);
      await member.get(bug).expect(404);
      await member
        .post(bug + "/comments")
        .set(headers)
        .send({ body: "test" })
        .expect(404);
      expect((await owner.get(bug)).body.assigneeId).toBeNull();
      await owner.delete(bug).set(headers).expect(200);
      await owner.get(bug).expect(404);
      await owner.delete(project).set(headers).expect(200);
      await owner.get(project).expect(404);
    });
    it("sets the secure host-only production cookie and fails closed without a configured origin", async () => {
      const previous = process.env.NODE_ENV,
        origin = process.env.WEB_ORIGIN;
      try {
        process.env.NODE_ENV = "production";
        delete process.env.WEB_ORIGIN;
        const credentials = { email: b.email, password: b.password };
        await request(app)
          .post("/auth/login")
          .set(headers)
          .send(credentials)
          .expect(403);
        process.env.WEB_ORIGIN = "https://fixflow.example.test";
        const login = await request(app)
          .post("/auth/login")
          .set(headers)
          .set("Origin", process.env.WEB_ORIGIN)
          .send(credentials)
          .expect(200);
        const cookie = login.headers["set-cookie"][0];
        expect(cookie).toMatch(
          /^__Host-fixflow=.*Path=\/.*HttpOnly.*Secure.*SameSite=Lax/,
        );
        expect(cookie).not.toContain("Domain=");
      } finally {
        process.env.NODE_ENV = previous;
        if (origin === undefined) delete process.env.WEB_ORIGIN;
        else process.env.WEB_ORIGIN = origin;
      }
    });
    it("revokes logout sessions and rejects expired sessions", async () => {
      await owner.post("/auth/logout").set(headers).expect(204);
      await owner.get("/auth/me").expect(401);
      const { email, password } = a;
      const user = (
        await owner
          .post("/auth/login")
          .set(headers)
          .send({ email, password })
          .expect(200)
      ).body;
      expect(
        await database().session.count({ where: { userId: user.id } }),
      ).toBe(1);
      await database().session.updateMany({
        where: { userId: user.id },
        data: { expiresAt: new Date(0) },
      });
      await owner.get("/auth/me").expect(401);
    });
  });
