import { defineConfig } from "@playwright/test";
const integration = process.env.FIXFLOW_DB_TESTS === "1";
const baseURL = integration ? "http://localhost:5191" : "http://localhost:5173";
export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL,
    channel: process.platform === "win32" ? "msedge" : undefined,
  },
  webServer: integration
    ? [
        {
          url: "http://localhost:4091/health",
          command: "npm run dev -w api",
          env: { PORT: "4091", WEB_ORIGIN: baseURL },
        },
        {
          url: baseURL,
          command: "npm run dev -w web -- --port 5191",
          env: { API_TARGET: "http://localhost:4091" },
        },
      ]
    : {
        url: baseURL,
        command: "npm run dev -w web",
        reuseExistingServer: !process.env.CI,
      },
});
