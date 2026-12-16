import AxeBuilder from "@axe-core/playwright";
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
  test.setTimeout(90000);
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
  const session = (await context.cookies()).find(
    (c) => c.name === "__Host-fixflow",
  );
  expect(session).toMatchObject({
    secure: true,
    httpOnly: true,
    sameSite: "Lax",
  });
  const opened = context.waitForEvent("page");
  await page.getByRole("link", { name: "Browse catalog" }).click();
  const host = await opened;
  const launch = host.getByRole("button", { name: "Report a bug" });
  await expect(launch).toBeVisible();
  await host.getByText("Studio 01 headphones").click();
  await host
    .getByRole("button", { name: "Add Studio 01 headphones to cart" })
    .click();
  await host.getByText("View cart").click();
  await host.getByLabel("Coupon code").fill("FLOW10");
  await host.getByRole("button", { name: "Apply coupon" }).click();
  await host.getByRole("link", { name: "Checkout" }).click();
  await host.reload();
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
  await launch.click();
  // Trigger an error in the same task as dismissal, before native close fires.
  await host
    .getByRole("button", { name: "Close report" })
    .evaluate((button) => {
      (button as HTMLButtonElement).click();
      history.replaceState(
        null,
        "",
        "/checkout?debug=synthetic-private-param" + location.hash,
      );
      window.dispatchEvent(
        new ErrorEvent("error", {
          message:
            "TypeError: Cannot read properties of synthetic-private-error",
        }),
      );
    });
  await host.getByRole("button", { name: "Place order", exact: true }).click();
  await expect(host.getByText(/Checkout failed/)).toBeVisible();
  await launch.click();
  const form = host.getByRole("dialog");
  await expect(form.getByText("POST /api/checkout · 503")).toBeVisible();
  await expect(form.getByText("TypeError: property unavailable")).toBeVisible();
  const scan = await new AxeBuilder({ page: host })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect
    .soft(scan.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]))
    .toEqual([]);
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
  await host.unroute("**/reports/*");
  await launch.click();
  await form.getByLabel("What went wrong?").fill("Checkout failed on retry");
  await form.getByRole("checkbox").check();
  await submit.click();
  await expect(host.getByText("Report sent")).toBeVisible();
  await host.close();
  await page.reload();
  await expect(page.getByText("Matching error signature")).toBeVisible();
  await page.getByRole("button", { name: "Link issue", exact: true }).click();
  await expect(page.getByRole("button", { name: "Unlink" })).toBeVisible();
  await expect(page.getByText("Mock AI · Local")).toBeVisible();
  await page.getByRole("button", { name: "Analyze issue" }).click();
  await expect(page.getByText("Possible causes · Unconfirmed")).toBeVisible();
  await page.getByLabel("Comment").fill("Reproduced in the demo store");
  await page.getByText("Post comment").click();
  await expect(page.getByText("Reproduced in the demo store")).toBeVisible();
  await page.getByLabel("Issue status").selectOption("Resolved");
  await expect(page.getByLabel("Issue status")).toHaveValue("Resolved");
  await page.reload();
  await expect(page.getByLabel("Issue status")).toHaveValue("Resolved");
  await page.screenshot({ path: "test-results/triaged.png", fullPage: true });
  await page.getByRole("link", { name: "Analytics", exact: true }).click();
  await page.getByLabel("Report source").selectOption("demomart");
  await page.getByText("POST /api/checkout · 503 (2)").click();
  await page.screenshot({
    path: "test-results/analysis-store.png",
    fullPage: true,
  });
  await page.getByRole("link", { name: /Checkout failed for me/ }).click();
  await expect(page.getByText("Technical context")).toBeVisible();
  await page.getByRole("link", { name: "Integration", exact: true }).click();
  await page.getByText("Review demo reports").click();
  await expect(
    page.getByText(/FIX-\d+ · Checkout failed for me/),
  ).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page
    .getByRole("button", { name: "Delete reviewed reports (2)" })
    .click();
  await expect(page.getByText("DemoMart reports deleted · 2")).toBeVisible();
  await page.getByRole("link", { name: "Issues", exact: true }).click();
  await expect(page.getByText("No issues yet")).toBeVisible();
});
test("DemoMart cart, image and coupon simulations recover through a successful mobile order", async ({
  page,
}) => {
  await page.goto("http://localhost:5192/");
  await page.screenshot({ path: "test-results/store.png" });
  await page.setViewportSize({ width: 375, height: 730 });
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const mode = page.getByLabel("Failure scenario");
  await button("Audio").click();
  await expect(page.locator(".products article")).toHaveCount(2);
  await page.getByText("Studio 01 headphones").click();
  await mode.selectOption("image");
  await expect(page.getByText("Image unavailable · 404")).toBeVisible();
  await mode.selectOption("cart");
  const add = button("Add Studio 01 headphones to cart");
  await add.click();
  await expect(page.locator("#notice")).toContainText("409");
  await mode.selectOption("coupon");
  await add.click();
  await page.getByText("View cart").click();
  await button("Increase Studio 01 headphones").click();
  await button("Apply coupon").click();
  await expect(page.locator("#notice")).toContainText("422");
  await mode.selectOption("none");
  await page.getByLabel("Coupon code").fill("FLOW10");
  await button("Apply coupon").click();
  await page.getByRole("link", { name: "Checkout" }).click();
  await page.getByLabel(/Express/).check();
  await page.reload();
  await expect(page.locator(".total")).toContainText("₹4,647");
  await page.screenshot({
    path: "test-results/mobile-shop.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
  await button("Place order").click();
  await expect(page.getByText("Order confirmed")).toBeVisible();
  await page.getByText("Continue shopping").click();
  await add.click();
  page.once("dialog", (d) => d.accept());
  await button("Reset shop").click();
  await expect(mode).toHaveValue("checkout");
  await expect(page.locator(".cart span")).toHaveText("0");
});
