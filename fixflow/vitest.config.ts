import { defineConfig } from "vitest/config";
export default defineConfig({
  // Database suites share one disposable schema and use serializable writes.
  test: {
    fileParallelism: process.env.FIXFLOW_DB_TESTS !== "1",
    include: ["**/src/**/*.test.{ts,tsx}"],
  },
});
