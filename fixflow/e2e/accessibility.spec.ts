import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("keyboard navigation and reflow at narrow widths", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/app");
  const opener = page.getByRole("button", { name: "Open navigation" });
  await opener.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Close navigation")).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByLabel("Exit demo")).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Close navigation")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await page.getByText("Report bug", { exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText("Report bug", { exact: true })).toBeFocused();
});
test("responsive landmarks and accessibility", async ({
  page,
  browserName,
}) => {
  test.setTimeout(90000);
  for (const [route, width] of [
    ["/", 320],
    ["/login", 360],
    ["/register", 768],
    ["/app", 1280],
    ["/app/issues", 320],
    ["/app/analytics", 768],
    ["/app/integration", 320],
    ["/app/settings", 375],
  ] as const) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto(route);
    await page.locator("main").first().waitFor();
    if (route === "/app/analytics") {
      await page.getByText("Daily counts").click();
      await expect(
        page
          .getByRole("table", { name: "Daily issue trends" })
          .locator("tbody tr"),
      ).toHaveCount(30);
    }
    await page.evaluate(() => document.fonts.ready);
    expect
      .soft(
        await page.evaluate(() => document.documentElement.scrollWidth),
        route,
      )
      .toBeLessThanOrEqual(width + 1);
    if (browserName === "chromium") {
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      for (const rule of results.violations)
        console.log(
          route,
          rule.id,
          rule.nodes
            .slice(0, 3)
            .map(
              (n) => n.target.join() + " " + n.failureSummary?.slice(0, 160),
            ),
        );
      expect
        .soft(
          results.violations.map((v) => v.id),
          route,
        )
        .toEqual([]);
    }
  }
});
