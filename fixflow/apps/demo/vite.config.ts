import { defineConfig, type Connect } from "vite";
const statuses: Record<string, number> = {
  "POST /api/checkout": 503,
  "POST /api/cart": 409,
  "POST /api/coupon": 422,
  "GET /api/images": 404,
};
const failure: Connect.NextHandleFunction = (req, res, next) => {
  const status = statuses[req.method + " " + req.url];
  if (!status) return next();
  res.statusCode = status;
  res.setHeader("Cache-Control", "no-store");
  res.end();
};
export default defineConfig({
  plugins: [
    {
      name: "simulated-shopping",
      configureServer(s) {
        s.middlewares.use(failure);
      },
      configurePreviewServer(s) {
        s.middlewares.use(failure);
      },
    },
  ],
});
