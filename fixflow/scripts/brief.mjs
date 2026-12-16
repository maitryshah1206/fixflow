import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const dir = resolve("docs/submission");
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "msedge" : undefined,
});
try {
  const page = await browser.newPage();
  await page.route(/^https?:/, (route) => route.abort());
  await page.emulateMedia({ media: "print" });
  await page.goto(pathToFileURL(resolve(dir, "brief.html")).href);
  const valid = await page.evaluate(
    () =>
      [...document.images].every((i) => i.naturalWidth > 0) &&
      [...document.querySelectorAll("main")].every(
        (m) =>
          m.scrollHeight <= m.clientHeight &&
          m.querySelector("footer").getBoundingClientRect().bottom <
            m.getBoundingClientRect().bottom - 24,
      ),
  );
  if (!valid) throw Error("Check brief images or page overflow");
  const pdf = await page.pdf({
    path: resolve(dir, "FixFlow.pdf"),
    printBackground: true,
    preferCSSPageSize: true,
    tagged: true,
  });
  if (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length !== 2)
    throw Error("Expected two pages");
  console.log("Two pages verified");
} finally {
  await browser.close();
}
