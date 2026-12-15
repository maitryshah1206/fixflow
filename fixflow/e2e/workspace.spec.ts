import { test, expect } from "@playwright/test";
test("registration is validation-only and demo resets locally", async ({
  page,
}) => {
  await page.goto("/register");
  await page.getByRole("button", { name: "Register · Demo only" }).click();
  await expect(page.getByText("Enter a valid email")).toBeVisible();
  await page.getByLabel("Email").fill("sample@example.test");
  await page.getByLabel("Password").fill("fictionaldemo");
  await page.getByRole("button", { name: "Register · Demo only" }).click();
  await page.getByLabel("Project", { exact: true }).selectOption("Orbit Admin");
  await expect(
    page.locator("tbody").getByText("CSV export skips final row"),
  ).toBeVisible();
  await page.getByText("Integration", { exact: true }).click();
  await expect(page.locator("pre")).toContainText("demo_orbit_admin");
  await page.getByText("Settings", { exact: true }).click();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Reset demo data").click();
  await expect(page.getByLabel("Project", { exact: true })).toHaveValue(
    "DemoMart",
  );
  await page.getByRole("link", { name: "Issues", exact: true }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText(/Page 2 of 3/)).toBeVisible();
  await page.getByLabel("Filter severity").selectOption("Critical");
  await expect(page.locator("tbody tr")).toHaveCount(3);
});
