import { defineConfig } from "@playwright/test";
const integration = process.env.FIXFLOW_DB_TESTS === "1";
const baseURL = integration ? "http://localhost:5191" : "http://localhost:5173";
export default defineConfig({
  testDir: "./e2e",
  use: { baseURL },
  workers: 2,
  timeout: 60000,
  expect: { timeout: 12000 },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        channel: process.platform === "win32" ? "msedge" : undefined,
      },
    },
    ...(["firefox", "webkit"] as const).map((browserName) => ({
      name: browserName,
      use: { browserName },
      testMatch: /(demo|accessibility)\.spec\.ts$/,
    })),
  ],
  webServer: integration
    ? [
        {
          url: "http://localhost:4091/health",
          command: "npm run dev -w api",
          env: {
            PORT: "4091",
            DEMOMART_ORIGIN: "http://localhost:5192",
            WEB_ORIGIN: baseURL,
            AI_MODE: "mock",
            OPENAI_API_KEY: "",
          },
        },
        {
          url: baseURL,
          command: "npm run dev -w web -- --port 5191",
          env: {
            API_TARGET: "http://localhost:4091",
            VITE_WIDGET_URL: "http://localhost:4091/widget.js",
            VITE_DEMO_ORIGIN: "http://localhost:5192",
          },
        },
        {
          url: "http://localhost:5192",
          command: "npm run dev -w demo -- --port 5192 --strictPort",
          env: {
            VITE_WIDGET_URL: "http://localhost:4091/widget.js",
            VITE_WEB_ORIGIN: baseURL,
          },
        },
      ]
    : {
        url: baseURL,
        command: "npm run dev -w web",
        reuseExistingServer: !process.env.CI,
      },
});
