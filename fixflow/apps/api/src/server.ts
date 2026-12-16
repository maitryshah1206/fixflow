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
if (process.env.NODE_ENV === "production") {
  for (const key of ["WEB_ORIGIN", "DEMOMART_ORIGIN"]) {
    const value = process.env[key];
    if (!value && key === "DEMOMART_ORIGIN") continue;
    const url = URL.parse(value ?? "");
    if (
      !url ||
      value !== url.origin ||
      !(
        url.protocol === "https:" ||
        (process.env.BIND_HOST === "localhost" &&
          url.protocol === "http:" &&
          url.hostname === "localhost")
      )
    )
      throw Error("Invalid " + key);
  }
  if (process.env.WEB_ORIGIN === process.env.DEMOMART_ORIGIN)
    throw Error("Use a separate shop origin");
  if (!process.env.DATABASE_URL) throw Error("Missing DATABASE_URL");
}
app.set(
  "trust proxy",
  z.coerce
    .number()
    .int()
    .min(0)
    .max(3)
    .parse(process.env.TRUST_PROXY_HOPS ?? 0),
);
app.listen(
  port,
  process.env.NODE_ENV === "production" && process.env.BIND_HOST !== "localhost"
    ? "0.0.0.0"
    : "localhost",
  () => console.log("FixFlow API on port", port),
);
