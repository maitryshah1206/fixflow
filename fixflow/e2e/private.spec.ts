import { test, expect, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
test.skip(
  process.env.FIXFLOW_DB_TESTS !== "1",
  "Requires disposable PostgreSQL",
);
test("private workspace lifecycle with two accounts", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(60000);
  const member = await browser.newPage({ baseURL });
  const email = (name: string) => name + randomUUID() + "@example.test";
  const a = email("owner"),
    b = email("member"),
    password = "synthetic password";
  async function register(p: Page, name: string, email: string) {
    await p.goto("/register");
    await p.getByLabel("Name", { exact: true }).fill(name);
    await p.getByLabel("Email").fill(email);
    await p.getByLabel("Password").fill(password);
    await p.getByRole("button", { name: "Register" }).click();
    await expect(p.getByText("Welcome, " + name)).toBeVisible();
  }
  await page.goto("/workspace");
  await expect(page).toHaveURL(/\/login$/);
  await register(page, "Ava", a);
  await register(member, "Lee", b);
  await page.getByLabel("Project name").fill("River Shop");
  await page
    .getByLabel("Allowed origins (optional)")
    .fill("https://shop.example.test");
  await page.getByRole("button", { name: "Create project" }).click();
  await expect(page.getByText("No issues yet")).toBeVisible();
  await page.reload();
  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await page.getByLabel("Registered email").fill(b);
  await page.getByRole("button", { name: "Add member" }).click();
  await expect(page.getByText(b)).toBeVisible();
  await page.getByText("Report bug", { exact: true }).click();
  await page
    .getByLabel("Title", { exact: true })
    .fill("Product availability missing");
  await page.getByLabel("Description").fill("No stock count after refresh");
  await page.getByLabel("Assignee").selectOption({ label: "Lee" });
  await page.getByRole("button", { name: "Create issue" }).click();
  await expect(
    page.getByRole("heading", { name: "Product availability missing" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Edit issue" }).click();
  await page.getByLabel("Title", { exact: true }).fill("Stock badge missing");
  await page.getByRole("button", { name: "Save issue" }).click();
  await expect(
    page.getByRole("heading", { name: "Stock badge missing" }),
  ).toBeVisible();
  await member.goto(page.url());
  await expect(
    member.getByRole("heading", { name: "Stock badge missing" }),
  ).toBeVisible();
  await expect(member.getByText("Delete issue")).toHaveCount(0);
  await member.getByLabel("Issue status").selectOption("Resolved");
  await expect(member.getByLabel("Issue status")).toHaveValue("Resolved");
  await member.getByLabel("Comment").fill("Rechecked");
  await member.getByText("Post comment").click();
  await expect(member.getByText("Lee · Rechecked")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Lee · Rechecked")).toBeVisible();
  await page.screenshot({ path: "test-results/private.png" });
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel("Email").fill(a);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByRole("link", { name: "Issues", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Issues" })).toBeVisible();
  await page.locator("tbody").getByText("Stock badge missing").click();
  page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete issue" }).click();
  await expect(page.getByText("No issues yet")).toBeVisible();
  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText(b)).toHaveCount(0);
  await member.reload();
  await expect(member.getByText("Welcome, Lee")).toBeVisible();
  await member.close();
  await page.getByRole("button", { name: "Delete project" }).click();
  await expect(page.getByText("Welcome, Ava")).toBeVisible();
});
