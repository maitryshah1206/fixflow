import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: "http://localhost:5173",
    channel: process.platform === "win32" ? "msedge" : undefined,
  },
  webServer: {
    url: "http://localhost:5173",
    command: "npm run dev -w web",
    reuseExistingServer: !process.env.CI,
  },
});
