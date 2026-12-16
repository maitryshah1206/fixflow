import { Router } from "express";
import { health, ready } from "../controllers/health.js";
import { guard } from "../middleware/session.js";
import { auth } from "../controllers/auth.js";
import { projects } from "../controllers/projects.js";
import { bugs } from "../controllers/bugs.js";
export const routes = Router()
  .get("/health", health)
  .get("/ready", ready)
  .post("/simulation/checkout", (_, res) => {
    res.status(503).end();
  })
  .post("/simulation/cart", (_, res) => {
    res.status(409).end();
  })
  .post("/simulation/coupon", (_, res) => {
    res.status(422).end();
  })
  .get("/simulation/images", (_, res) => {
    res.status(404).end();
  })
  .use(guard)
  .use("/auth", auth)
  .use("/projects", projects)
  .use(bugs);
