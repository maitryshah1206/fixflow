// @vitest-environment jsdom
import { it, expect } from "vitest";
import { render, fireEvent, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { metrics, sample, filterIssues, mock, analysis, report } from "./data";
import Landing from "./Landing";
const rows = sample();
it("counts open and resolved independently", () => {
  expect(metrics(rows.slice(0, 5))).toEqual([5, 2, 1, 1]);
});
it("combines severity, status and text", () => {
  expect(filterIssues(rows, "CHECKOUT", "Open", "Critical")[0].id).toBe(
    "FIX-128",
  );
  expect(filterIssues(rows, "FIX-128", "Closed", "")).toHaveLength(0);
});
it("rejects malformed analysis", () => {
  expect(
    analysis.safeParse({ ...mock(rows[0]), suggestedSeverity: "urgent" })
      .success,
  ).toBe(false);
});
it("rejects blank reports", () => {
  expect(
    report.safeParse({ description: "      ", severity: "High" }).success,
  ).toBe(false);
});
it("changes the preview ticket when switching reports", () => {
  render(
    <MemoryRouter>
      <Landing />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText("Example bug report"), {
    target: { value: "1" },
  });
  expect(screen.getByRole("heading", { name: rows[1].title })).toBeTruthy();
});
