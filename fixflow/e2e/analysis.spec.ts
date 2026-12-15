import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
test.skip(
  process.env.FIXFLOW_DB_TESTS !== "1",
  "Requires disposable PostgreSQL",
);
test("local analysis, persisted suggestions and reversible duplicate links", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.goto("/register");
  await page.getByLabel("Name", { exact: true }).fill("Test analyst");
  await page.getByLabel("Email").fill(randomUUID() + "@example.test");
  await page.getByLabel("Password").fill("synthetic password");
  await page.getByRole("button", { name: "Register" }).click();
  await page.getByLabel("Project name").fill("Bug lab");
  await page.getByRole("button", { name: "Create project" }).click();
  await expect(page.getByText("No issues yet")).toBeVisible();
  for (const title of [
    "Checkout button stuck after payment",
    "Checkout button stuck after payment on mobile",
  ]) {
    await page.getByRole("link", { name: "Report bug" }).click();
    await page.getByLabel("Title", { exact: true }).fill(title);
    await page.getByLabel("Description").fill("POST /api/checkout 503");
    await page.getByRole("button", { name: "Create issue" }).click();
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    if (!title.endsWith("mobile"))
      await page.getByRole("link", { name: "Dashboard", exact: true }).click();
  }
  await expect(page.getByText(/% similarity/)).toBeVisible();
  await expect(page.getByText("Matching error signature")).toBeVisible();
  await expect(page.getByText("Mock AI · Local")).toBeVisible();
  await page.route(
    "**/analyze",
    (route) =>
      route.fulfill({
        status: 502,
        json: { error: "Simulated provider failure" },
      }),
    { times: 1 },
  );
  await page.getByRole("button", { name: "Analyze issue" }).click();
  await expect(
    page.getByText("Analysis did not complete.", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Retry analysis" }).click();
  await expect(page.getByText("Possible causes · Unconfirmed")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Suggested tests")).toBeVisible();
  await page.getByText("AI analysis", { exact: true }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: "test-results/triage.png", fullPage: true });
  await page.getByRole("button", { name: "Link issue", exact: true }).click();
  await expect(page.getByRole("button", { name: "Unlink" })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Unlink" }).click();
  await expect(
    page.getByRole("button", { name: "Link issue", exact: true }),
  ).toBeVisible();
});
