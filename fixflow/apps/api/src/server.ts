import { app } from "./app.js";
import { z } from "zod";
import { existsSync } from "node:fs";
if (existsSync("../../.env")) process.loadEnvFile("../../.env");
const port = z.coerce
  .number()
  .int()
  .min(1)
  .max(65535)
  .parse(process.env.PORT ?? 4000);
app.listen(
  port,
  process.env.NODE_ENV === "production" ? "0.0.0.0" : "localhost",
  () => console.log("FixFlow API on port", port),
);
