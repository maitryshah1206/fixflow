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
          url: "http://localhost:4091/ready",
          command: "npm start -w api",
          timeout: 120000,
          env: {
            PORT: "4091",
            NODE_ENV: "production",
            BIND_HOST: "localhost",
            TRUST_PROXY_HOPS: "0",
            DEMOMART_ORIGIN: "http://localhost:5192",
            WEB_ORIGIN: baseURL,
            AI_MODE: "mock",
            OPENAI_API_KEY: "",
          },
        },
        {
          url: baseURL,
          command: "node scripts/serve-site.mjs web",
        },
        {
          url: "http://localhost:5192",
          command: "node scripts/serve-site.mjs demo",
        },
      ]
    : {
        url: baseURL,
        command: "npm run dev -w web",
        reuseExistingServer: !process.env.CI,
      },
});
