import type { Issue } from "./data";
export function summarize(
  rows: Issue[],
  days: number,
  source: string,
  now = Date.now(),
) {
  const today = new Date(now);
  const dates = Array.from(
    { length: days },
    (_, i) =>
      new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - days + 1 + i,
      ),
  );
  const start = +dates[0];
  const scoped = rows.filter(
    (b) => source === "all" || (b.source ?? "sample") === source,
  );
  const selected = scoped.filter((b) => b.created >= start && b.created <= now);
  const closed = scoped.filter(
    (b) =>
      b.resolved != null &&
      b.resolved >= Math.max(start, b.created) &&
      b.resolved <= now,
  );
  const data = dates.map((date, i) => {
    const within = (n: number) =>
      n >= +date && n < (dates[i + 1]?.getTime() ?? now + 1);
    return {
      date: date.toLocaleDateString(
        "en-US",
        days === 7 ? { weekday: "short" } : { month: "short", day: "numeric" },
      ),
      Reported: selected.filter((b) => within(b.created)).length,
      Resolved: closed.filter((b) => within(b.resolved!)).length,
    };
  });
  const failures = new Map<string, Issue[]>();
  for (const b of selected) {
    for (const label of new Set(
      b.failures?.map((f) => f.method + " " + f.route + " · " + f.status),
    )) {
      const group = failures.get(label) ?? [];
      group.push(b);
      failures.set(label, group);
    }
  }
  return {
    selected,
    closed,
    data,
    average: closed.length
      ? closed.reduce((sum, b) => sum + b.resolved! - b.created, 0) /
        closed.length
      : undefined,
    failures: [...failures].sort((a, b) => b[1].length - a[1].length),
  };
}
