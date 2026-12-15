import { it, expect } from "vitest";
import { sample } from "./data";
import { summarize } from "./analytics";
it("counts resolutions separately from new reports and counts repeated failures once", () => {
  const now = +new Date(2026, 11, 16, 12),
    old = +new Date(2026, 10, 1);
  const failure = { method: "POST", route: "/api/checkout", status: 503 };
  const row = {
    ...sample()[0],
    source: "demomart" as const,
    failures: [failure, failure],
    created: now,
    resolved: undefined,
  };
  const rows = [
    row,
    { ...row, created: old, resolved: now },
    { ...row, created: now + 1 },
    { ...row, source: "manual" as const },
  ];
  const result = summarize(rows, 7, "demomart", now);
  expect(result.data[6]).toMatchObject({ Reported: 1, Resolved: 1 });
  expect(result.average).toBe(now - old);
  expect(result.failures[0][1]).toHaveLength(1);
  expect(summarize(rows, 7, "widget", now).average).toBeUndefined();
});
