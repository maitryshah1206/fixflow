import express from "express";
import { routes } from "./routes/index.js";
import { publicRoutes } from "./controllers/reports.js";
import { HttpError } from "./middleware/session.js";
import { ZodError } from "zod";
import type { ErrorRequestHandler } from "express";
const failures: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof HttpError)
    res.status(err.status).json({ error: err.message });
  else if (err instanceof ZodError)
    res.status(400).json({
      error: err.issues
        .map((i) => [i.path.join("."), i.message].join(" "))
        .join(". "),
    });
  else if (err.code === "P2002")
    res.status(409).json({
      error: _req.path.endsWith("/relations")
        ? "These issues are already linked."
        : "This email or membership already exists.",
    });
  else if (err.code === "P2034")
    res
      .status(409)
      .json({ error: "Another change was saved. Refresh and retry." });
  else if (err.status === 413)
    res.status(413).json({ error: "Request too large." });
  else if (err.status === 400) res.status(400).json({ error: "Invalid JSON." });
  else
    res.status(503).json({
      error:
        "Service unavailable. Check the database connection or try again later.",
    });
};
export const app = express()
  .disable("x-powered-by")
  .use((_req, res, next) => {
    res.set({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Cache-Control": "no-store",
    });
    next();
  })
  .use(publicRoutes)
  .use(express.json({ limit: "32kb" }))
  .use(routes)
  .use(failures);
