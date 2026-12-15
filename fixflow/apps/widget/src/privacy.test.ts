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
