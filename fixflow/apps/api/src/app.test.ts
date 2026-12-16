import { it } from "vitest";
import request from "supertest";
import { app } from "./app.js";
it("answers liveness without database configuration", async () => {
  await request(app)
    .get("/health")
    .expect(200, { service: "fixflow", status: "ok" });
});
it("requires a session to list projects", async () => {
  await request(app)
    .get("/projects")
    .expect("Cache-Control", "no-store")
    .expect("Referrer-Policy", "no-referrer")
    .expect("X-Content-Type-Options", "nosniff")
    .expect(401);
});
it("serves fixed shop simulation responses without reflecting input", async () => {
  for (const [path, status] of [
    ["checkout", 503],
    ["coupon", 422],
    ["cart", 409],
  ] as const)
    await request(app)
      .post("/simulation/" + path)
      .send({ example: "synthetic" })
      .expect(status, "");
  await request(app).get("/simulation/images").expect(404, "");
});
it.skipIf(process.env.FIXFLOW_DB_TESTS !== "1")(
  "checks installed migrations and similarity",
  async () => {
    await request(app).get("/ready").expect(200, { status: "ready" });
  },
);
