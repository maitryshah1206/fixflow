import { test, expect } from "@playwright/test";
test("report, discuss, resolve and search", async ({ page }, info) => {
  await page.goto("/");
  await page.screenshot({ path: info.outputPath("home.png") });
  await page.getByText("Try live demo").click();
  await expect(page.getByText("Total bugs")).toBeVisible();
  await page.screenshot({ path: info.outputPath("dashboard.png") });
  await page.getByText("Report bug", { exact: true }).click();
  await page
    .getByLabel("Description", { exact: true })
    .fill("Shipping option is missing");
  await page.getByText("Create issue").click();
  await expect(
    page.getByRole("heading", { name: "Shipping option is missing" }),
  ).toBeVisible();
  await page.getByLabel("Comment", { exact: true }).fill("Checked on mobile");
  await page.getByText("Post comment").click();
  await expect(page.getByText("Alex · Checked on mobile")).toBeVisible();
  await page.getByLabel("Status FIX-129").selectOption("Resolved");
  await page.reload();
  await expect(page.getByLabel("Status FIX-129")).toHaveValue("Resolved");
  await page.getByText("All issues", { exact: true }).click();
  await page.getByLabel("Filter issues").fill("shipping option");
  await page.getByLabel("Filter status").selectOption("Resolved");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.getByText("Analytics", { exact: true }).click();
  await page.getByLabel("Date range").selectOption("7");
  await expect(page.getByText("Browsers", { exact: true })).toBeVisible();
});
test("mobile navigation and theme", async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.screenshot({ path: info.outputPath("mobile.png") });
  await page.getByLabel("Navigation", { exact: true }).click();
  await page.getByRole("link", { name: "Live demo", exact: true }).click();
  await page.getByLabel("Open navigation").click();
  await page.getByText("Settings", { exact: true }).click();
  await page.getByLabel("Toggle theme").last().click();
  await expect(page.locator("html")).toHaveClass("dark");
  await expect(page.getByLabel("Toggle theme").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByLabel("Toggle theme").first().click();
  await expect(page.getByLabel("Toggle theme").last()).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(page.getByText("Reset demo data")).toBeVisible();
});
