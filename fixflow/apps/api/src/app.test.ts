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
