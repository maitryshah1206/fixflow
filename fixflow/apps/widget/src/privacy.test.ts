// @vitest-environment jsdom
import { it, expect } from "vitest";
import { safePath, safeError, sensitive } from "@fixflow/shared/privacy";
import { push, device } from "./capture";
it("keeps only approved route segments and stable redaction markers", () => {
  expect(safePath("/api/users/abc@example.test/orders/325?key=test#test")).toBe(
    "/api/users/:id/orders/:id",
  );
  expect(safePath("/checkout/%45va/opaque-name")).toBe("/checkout/:id/:id");
  expect(safePath("/shop/:id")).toBe("/shop/:id");
});
it("drops dynamic error details and user agent strings", () => {
  expect(
    safeError("Uncaught TypeError: Cannot read properties of hidden"),
  ).toBe("TypeError: property unavailable");
  expect(safeError("Custom content")).toBe("Script error");
  expect(device("Windows NT 10.0 Chrome/131.22.3 Edg/133.0")).toEqual({
    os: "Windows",
    browser: "Edge 133",
  });
});
it("rejects recognizable private text and bounds recent actions", () => {
  for (const text of [
    "Call +1 333-555-0101",
    "name@example.test",
    "token=example",
    "https://test.invalid/?q=a",
    "password: sample",
  ])
    expect(sensitive(text)).toBe(true);
  expect(sensitive("Cannot reset my password")).toBe(false);
  const items: number[] = [];
  for (let i = 0; i < 12; i++) push(items, i, 4);
  expect(items).toEqual([8, 9, 10, 11]);
});
it("excludes third-party requests and private actions from snapshots", async () => {
  const { observe } = await import("./capture");
  const original = window.fetch,
    open = XMLHttpRequest.prototype.open;
  try {
    window.fetch = async () => new Response(null, { status: 503 });
    const watch = observe(
      document.createElement("div"),
      new URL("/reports/test", location.href),
    );
    const button = document.createElement("button");
    button.dataset.fixflowPrivate = "";
    button.dataset.fixflowAction = "Place order";
    document.body.append(button);
    button.click();
    button.remove();
    await window.fetch("https://external.invalid/api/login");
    const url = new URL("/api/login", location.href);
    url.username = "synthetic";
    await window.fetch(url);
    await window.fetch("/reports/test");
    await window.fetch("/api/checkout?name=hidden");
    expect(watch.snapshot()).toMatchObject({
      interactions: [],
      failures: [{ method: "GET", route: "/api/checkout", status: 503 }],
    });
    watch.reset();
    expect(watch.snapshot().failures).toEqual([]);
  } finally {
    window.fetch = original;
    XMLHttpRequest.prototype.open = open;
  }
});
