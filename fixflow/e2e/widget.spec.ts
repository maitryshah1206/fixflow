import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
test.skip(
  process.env.FIXFLOW_DB_TESTS !== "1",
  "Requires disposable PostgreSQL",
);
test("DemoMart reviews a frozen sanitized snapshot and sends it once to the correct private project", async ({
  page,
  context,
}) => {
  test.setTimeout(60000);
  page.setDefaultTimeout(12000);
  await page.goto("/register");
  await page.getByLabel("Name", { exact: true }).fill("Test owner");
  await page.getByLabel("Email").fill(randomUUID() + "@example.test");
  await page.getByLabel("Password").fill("test only password");
  await page.getByRole("button", { name: "Register" }).click();
  await page.getByLabel("Project name").fill("Checkout lab");
  await page.getByRole("button", { name: "Create project" }).click();
  await page.getByRole("link", { name: "Integration", exact: true }).click();
  await page
    .getByRole("button", { name: "Allow http://localhost:5192" })
    .click();
  await expect(page.getByRole("link", { name: "Open DemoMart" })).toBeVisible({
    timeout: 10000,
  });
  const opened = context.waitForEvent("page");
  await page.getByRole("link", { name: "Open DemoMart" }).click();
  const host = await opened;
  const launch = host.getByRole("button", { name: "Report a bug" });
  await expect(launch).toBeVisible();
  const reports: string[] = [];
  host.on("request", (r) => {
    if (r.method() === "POST" && r.url().includes("/reports/"))
      reports.push(r.postData() ?? "");
  });
  await launch.click();
  await host.keyboard.press("Escape");
  await expect(host.getByRole("dialog")).not.toBeVisible();
  await host.getByLabel("Gift note").fill("synthetic-private-note");
  await host.evaluate(() => {
    history.replaceState(
      null,
      "",
      "/checkout?debug=synthetic-private-param" + location.hash,
    );
    window.dispatchEvent(
      new ErrorEvent("error", {
        message: "TypeError: Cannot read properties of synthetic-private-error",
      }),
    );
  });
  await host.getByRole("button", { name: "Place order", exact: true }).click();
  await expect(host.getByText(/Checkout failed/)).toBeVisible();
  await launch.click();
  const form = host.getByRole("dialog");
  await expect(form.getByText("POST /api/checkout · 503")).toBeVisible();
  await expect(form.getByText("TypeError: property unavailable")).toBeVisible();
  await form.getByLabel("What went wrong?").fill("Checkout failed for me");
  const submit = form.getByRole("button", { name: "Send report" });
  await expect(submit).toBeDisabled();
  await form.getByRole("button", { name: "Add masked screenshot" }).click();
  await expect(form.locator("canvas")).toBeVisible();
  await form.getByRole("button", { name: "Remove screenshot" }).click();
  await expect(form.locator("canvas")).not.toBeVisible();
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Add masked screenshot" }).click();
  await expect(submit).toBeDisabled();
  await form.getByRole("checkbox").check();
  expect(reports).toHaveLength(0);
  await host.setViewportSize({ width: 1280, height: 960 });
  await form.evaluate((el) => (el.scrollTop = 0));
  await host.screenshot({ path: "test-results/widget.png" });
  const sent = host.waitForRequest(
    (req) => req.method() === "POST" && req.url().includes("/reports/"),
  );
  await submit.click();
  await expect(host.getByText("Report sent")).toBeVisible();
  const headers = await (await sent).allHeaders();
  expect(headers.cookie).toBeUndefined();
  expect(headers.referer).toBeUndefined();
  expect(reports).toHaveLength(1);
  expect(reports[0]).not.toContain("synthetic-private");
  expect(JSON.parse(reports[0]).context.interactions).toEqual(["Place order"]);
  await host.getByText("Done", { exact: true }).click();
  await launch.click();
  await expect(form.getByText(/POST/)).toHaveCount(0);
  await host.keyboard.press("Escape");
  await page.getByRole("link", { name: "Issues", exact: true }).click();
  await page.locator("tbody").getByText("Checkout failed for me").click();
  await expect(page.getByText("Technical context")).toBeVisible();
  await expect(page.getByText("POST /api/checkout")).toBeVisible();
  await expect(page.getByText("503", { exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: /Masked layout/ })).toBeVisible();
  await page.screenshot({ path: "test-results/widget-ticket.png" });
  await host.setViewportSize({ width: 375, height: 700 });
  await host.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/checkout");
        xhr.onloadend = () => resolve();
        xhr.send();
      }),
  );
  await launch.click();
  await expect(form.getByText("POST /api/checkout · 503")).toBeVisible();
  await host.keyboard.press("Escape");
  await expect(launch).toBeVisible();
  await host.getByRole("button", { name: "Place order", exact: true }).click();
  await launch.click();
  await form.getByLabel("What went wrong?").fill("Another checkout attempt");
  await form.getByRole("checkbox").check();
  await host.route("**/reports/*", (route) => route.abort());
  await submit.click();
  await expect(form.getByRole("alert")).toContainText(
    "Delivery could not be confirmed",
  );
  await expect(submit).toBeDisabled();
  await host.keyboard.press("Escape");
  await host.getByRole("button", { name: "Place order", exact: true }).click();
  await expect(host.getByText(/Checkout failed/)).toBeVisible();
  await host.close();
});
