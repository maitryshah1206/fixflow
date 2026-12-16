import { database } from "../db/index.js";
import type { RequestHandler } from "express";
export const health: RequestHandler = (_, res) => {
  res.json({ service: "fixflow", status: "ok" });
};
export const ready: RequestHandler = async (_, res) => {
  try {
    await database()
      .$queryRaw`SELECT similarity('ready','ready'), (SELECT "signature" FROM "Bug" LIMIT 0)`;
    res.json({ status: "ready" });
  } catch {
    res.status(503).json({ status: "unavailable" });
  }
};
