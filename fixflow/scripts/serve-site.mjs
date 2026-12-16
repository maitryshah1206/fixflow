// Local rehearsal only. Consume the generated routing table with a fixed upstream.
import express from "express";
import { request } from "node:http";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
const site = process.argv[2];
if (!["web", "demo"].includes(site)) throw Error("Choose web or demo");
const dir = resolve("release/local", site);
const { headers, rewrites } = JSON.parse(
  readFileSync(resolve(dir, "vercel.json"), "utf8"),
);
const app = express().disable("x-powered-by");
app.use((req, res, next) => {
  for (const { key, value } of headers[0].headers) res.set(key, value);
  next();
});
for (const { source, destination } of rewrites) {
  if (source === "/(.*)") continue;
  const prefix = source.endsWith("/:path*");
  app.all(prefix ? "/api/{*path}" : source, (req, res) => {
    const path = destination.replace(":path*", () => req.originalUrl.slice(5));
    if (!path.startsWith("http://localhost:4091/")) return res.sendStatus(502);
    const upstream = request(
      path,
      {
        method: req.method,
        headers: { ...req.headers, host: "localhost:4091" },
      },
      (response) => {
        res.writeHead(response.statusCode, response.headers);
        response.pipe(res);
      },
    );
    upstream.on("error", () => res.sendStatus(502));
    req.pipe(upstream);
  });
}
app.use(express.static(resolve(dir, "dist")));
app.get("/{*path}", (_, res) => res.sendFile(resolve(dir, "dist/index.html")));
app.listen(site === "web" ? 5191 : 5192, "localhost");
