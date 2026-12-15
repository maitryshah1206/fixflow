import { it } from "vitest";
import request from "supertest";
import { app } from "./app.js";
it("answers liveness without database configuration", async () => {
  await request(app)
    .get("/health")
    .expect(200, { service: "fixflow", status: "ok" });
});
it("does not expose an unfinished API", async () => {
  await request(app).get("/projects").expect(404);
});
