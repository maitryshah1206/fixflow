import { build } from "vite";
import { mkdir, writeFile, readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
const local = process.argv.includes("--local");
const [api, web, demo] = local
  ? ["http://localhost:4091", "http://localhost:5191", "http://localhost:5192"]
  : ["API_ORIGIN", "WEB_ORIGIN", "DEMOMART_ORIGIN"].map((key) => {
      const value = process.env[key];
      const url = URL.parse(value ?? "");
      if (!url || url.protocol !== "https:" || url.origin !== value)
        throw Error(
          key + " must be an exact HTTPS origin without a trailing slash",
        );
      return value;
    });
if (new Set([api, web, demo]).size !== 3)
  throw Error("Use separate API, web and shop origins");
Object.assign(process.env, {
  VITE_WIDGET_URL: api + "/widget.js",
  VITE_WEB_ORIGIN: web,
  VITE_DEMO_ORIGIN: demo,
});
for (const name of ["web", "demo"]) {
  const dir = resolve(local ? "release/local" : "release/hosted", name);
  await mkdir(dir, { recursive: true });
  await build({
    root: resolve("apps", name),
    build: { outDir: resolve(dir, "dist"), emptyOutDir: true },
  });
  // Verify compiled public settings before handing bundles to the release job.
  const files = await readdir(resolve(dir, "dist/assets"));
  const code = (
    await Promise.all(
      files
        .filter((file) => file.endsWith(".js"))
        .map((file) => readFile(resolve(dir, "dist/assets", file), "utf8")),
    )
  ).join("\n");
  for (const expected of [api + "/widget.js", name === "web" ? demo : web]) {
    if (!code.includes(expected))
      throw Error("Missing public origin in " + name);
  }
  if (
    /postgres(ql)?:\/\/|OPENAI_API_KEY|DATABASE_URL/i.test(code) ||
    (!local && /http:\/\/localhost:(4000|5173|5174)/.test(code))
  )
    throw Error("Review public settings in " + name);
  const routes =
    name === "web"
      ? [{ source: "/api/:path*", destination: api + "/:path*" }]
      : ["checkout", "cart", "coupon", "images"].map((key) => ({
          source: "/api/" + key,
          destination: api + "/simulation/" + key,
        }));
  const headers = {
    "Referrer-Policy": "same-origin",
    "X-Content-Type-Options": "nosniff",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "X-Frame-Options": "DENY",
  };
  const config = {
    framework: null,
    buildCommand: "",
    outputDirectory: "dist",
    headers: [
      {
        source: "/(.*)",
        headers: Object.entries(headers).map(([key, value]) => ({
          key,
          value,
        })),
      },
    ],
    rewrites: [...routes, { source: "/(.*)", destination: "/index.html" }],
  };
  await writeFile(
    resolve(dir, "vercel.json"),
    JSON.stringify(config, null, 2) + "\n",
  );
}
