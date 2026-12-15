import { describe, it, expect, vi, afterEach, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { app } from "./app.js";
import { database } from "./db/index.js";
const headers = {
  Origin: process.env.WEB_ORIGIN || "http://localhost:5173",
  "X-FixFlow": "1",
};
const owner = request.agent(app),
  other = request.agent(app);
const account = () => ({
  email: randomUUID() + "@example.test",
  name: "Test account",
  password: "synthetic test",
});
let id = "",
  same = "",
  foreign = "",
  project = "";
const path = () => "/bugs/" + id;
const report = {
  title: "Checkout confirmation page remains blank",
  description: "POST /api/orders/456 503",
  severity: "High",
};
describe
  .skipIf(process.env.FIXFLOW_DB_TESTS !== "1")
  .sequential("analysis and matching", () => {
    afterAll(async () => {
      await database().$disconnect();
    });
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    });
    it("ranks at most three candidates, scopes by project and recognizes normalized signatures", async () => {
      await owner
        .post("/auth/register")
        .set(headers)
        .send(account())
        .expect(201);
      await other
        .post("/auth/register")
        .set(headers)
        .send(account())
        .expect(201);
      project = (await owner.post("/projects").set(headers).send({ name: "A" }))
        .body.id;
      const second = (
        await owner.post("/projects").set(headers).send({ name: "B" })
      ).body.id;
      const create = async (p: string, data: typeof report) =>
        (
          await owner
            .post("/projects/" + p + "/bugs")
            .set(headers)
            .send(data)
            .expect(201)
        ).body.id;
      id = await create(project, report);
      foreign = await create(second, report);
      same = await create(project, {
        ...report,
        title: "Service interrupted",
        description: "POST /api/orders/789 503",
      });
      for (let i = 0; i < 4; i++)
        await create(project, {
          ...report,
          title: report.title + " " + i,
          description: "The page is blank after purchase",
        });
      const { candidates } = (await owner.get(path()).expect(200)).body;
      expect(candidates).toHaveLength(3);
      expect(candidates.map((c: { id: string }) => c.id)).not.toContain(
        foreign,
      );
      expect(candidates[0]).toMatchObject({ id: same, signatureMatch: true });
      expect(candidates[1].similarity).toBeGreaterThanOrEqual(
        candidates[2].similarity,
      );
    });
    it("blocks self links, unrelated projects and nonmembers, and links in both directions", async () => {
      const url = path() + "/relations";
      await other.post(url).set(headers).send({ targetId: same }).expect(404);
      await owner.post(url).set(headers).send({ targetId: id }).expect(400);
      await owner
        .post(url)
        .set(headers)
        .send({ targetId: foreign })
        .expect(404);
      await owner.post(url).set(headers).send({ targetId: same }).expect(200);
      const reverse = "/bugs/" + same;
      expect((await owner.get(reverse)).body.links[0].id).toBe(id);
      await owner
        .post(reverse + "/relations")
        .set(headers)
        .send({ targetId: id })
        .expect(409);
      await owner
        .delete(reverse + "/relations/" + id)
        .set(headers)
        .expect(200);
      expect((await owner.get(path())).body.links).toEqual([]);
    });
    it("keeps a saved analysis after provider failure, supports retry and discards stale output", async () => {
      const send = vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(new Response(null, { status: 400 }));
      vi.stubGlobal("fetch", send);
      vi.stubEnv("AI_MODE", "openai");
      vi.stubEnv("OPENAI_API_KEY", "test-only");
      const url = path() + "/analyze";
      await other.post(url).set(headers).send({ mode: "openai" }).expect(404);
      const mock = (
        await owner.post(url).set(headers).send({ mode: "mock" }).expect(200)
      ).body;
      expect(mock.mode).toBe("mock");
      expect(send).not.toHaveBeenCalled();
      const before = (await owner.get(path())).body;
      const payload = { mode: "openai", updatedAt: before.updatedAt };
      await owner.post(url).set(headers).send(payload).expect(502);
      const kept = (await owner.get(path())).body;
      expect(kept.description).toBe(report.description);
      expect(kept.analysis.result).toEqual(mock.result);
      send.mockResolvedValueOnce(
        Response.json({
          status: "completed",
          output: [
            {
              type: "message",
              content: [
                { type: "output_text", text: JSON.stringify(mock.result) },
              ],
            },
          ],
        }),
      );
      await owner.post(url).set(headers).send(payload).expect(200);
      expect((await owner.get(path())).body.analysis.mode).toBe("openai");
      await owner
        .patch(path())
        .set(headers)
        .send({ title: "Updated issue" })
        .expect(200);
      await owner.post(url).set(headers).send(payload).expect(409);
      expect((await owner.get(path())).body.analysis).toBeNull();
      expect(send).toHaveBeenCalledTimes(2);
    });
  });
