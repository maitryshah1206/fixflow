import { defineConfig, type Connect } from "vite";
const failure: Connect.NextHandleFunction = (req, res, next) => {
  if (req.method === "POST" && req.url === "/api/checkout") {
    res.statusCode = 503;
    res.end();
    return;
  }
  next();
};
export default defineConfig({
  plugins: [
    {
      name: "simulated-checkout",
      configureServer(s) {
        s.middlewares.use(failure);
      },
      configurePreviewServer(s) {
        s.middlewares.use(failure);
      },
    },
  ],
});
