import express from "express";
import { routes } from "./routes/index.js";
export const app = express()
  .disable("x-powered-by")
  .use(express.json({ limit: "32kb" }))
  .use(routes);
