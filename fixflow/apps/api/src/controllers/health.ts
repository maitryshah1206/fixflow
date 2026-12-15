import type { RequestHandler } from "express";
export const health: RequestHandler = (_, res) => {
  res.json({ service: "fixflow", status: "ok" });
};
