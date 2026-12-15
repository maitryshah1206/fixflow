import { Router } from "express";
import { health } from "../controllers/health.js";
export const routes = Router().get("/health", health);
