import { it, expect, afterAll } from "vitest";
import request from "supertest";
import { app } from "./app.js";
import { database } from "./db/index.js";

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
afterAll(async () => {
  if (process.env.FIXFLOW_DB_TESTS === "1") await database().$disconnect();
});

it.skipIf(process.env.FIXFLOW_DB_TESTS !== "1")(
  "restricts reviewed demo cleanup to the owner, source and project",
  async () => {
    const headers = {
      Origin: process.env.WEB_ORIGIN || "http://localhost:5173",
      "X-FixFlow": "1",
    };
    const demo = process.env.DEMOMART_ORIGIN || "http://localhost:5174";
    const register = async () => {
      const agent = request.agent(app),
        email = crypto.randomUUID() + "@example.test";
      await agent
        .post("/auth/register")
        .set(headers)
        .send({ email, name: "Lab Tester", password: "fictional password" })
        .expect(201);
      return { agent, email };
    };
    const { agent } = await register(),
      member = await register();
    const create = async (name: string) =>
      (
        await agent
          .post("/projects")
          .set(headers)
          .send({ name, origins: [demo, origin] })
          .expect(201)
      ).body;
    const a = await create("Reset lab"),
      b = await create("Second lab");
    const url = "/projects/" + a.id;
    const post = (key: string, site = demo) =>
      request(app)
        .post("/reports/" + key)
        .set("Origin", site)
        .send(body)
        .expect(201);
    const review = async () =>
      (await agent.get(url + "/demo-reports").expect(200)).body;
    const reset = (revision: string, confirm = true) =>
      agent
        .post(url + "/demo-reset")
        .set(headers)
        .send({ confirm, revision });
    await member.agent.get(url + "/demo-reports").expect(404);
    await agent
      .post(url + "/members")
      .set(headers)
      .send({ email: member.email });
    await member.agent.get(url + "/demo-reports").expect(403);
    await agent
      .post(url + "/bugs")
      .set(headers)
      .send({
        title: "Manual report",
        description: body.description,
        severity: "High",
      })
      .expect(201);
    await post(a.widgetKey, origin);
    await post(a.widgetKey);
    await post(b.widgetKey);
    const old = await review();
    expect(old.items).toHaveLength(1);
    await member.agent
      .post(url + "/demo-reset")
      .set(headers)
      .send({ revision: old.revision, confirm: true })
      .expect(403);
    await reset(old.revision, false).expect(400);
    await post(a.widgetKey);
    await reset(old.revision).expect(409);
    await reset((await review()).revision).expect(200, { count: 2 });
    await reset((await review()).revision).expect(200, { count: 0 });
    expect(await database().bug.count({ where: { projectId: a.id } })).toBe(2);
    expect(await database().bug.count({ where: { projectId: b.id } })).toBe(1);
  },
);
