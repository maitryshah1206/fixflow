import { Router } from "express";
import { health } from "../controllers/health.js";
import { guard } from "../middleware/session.js";
import { auth } from "../controllers/auth.js";
import { projects } from "../controllers/projects.js";
import { bugs } from "../controllers/bugs.js";
export const routes = Router()
  .get("/health", health)
  .use(guard)
  .use("/auth", auth)
  .use("/projects", projects)
  .use(bugs);
