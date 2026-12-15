import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { day, metrics, type Issue } from "./data";
import { Bug, CircleDot, CheckCircle2, AlertOctagon } from "lucide-react";
import { useState } from "react";
const colors = [
  "#4f46e5",
  "#14b8a6",
  "#a78bfa",
  "#f59e0b",
  "#f87171",
  "#64748b",
];
function Distribution({
  rows,
  field,
  title,
}: {
  rows: Issue[];
  field: "browser" | "category" | "severity" | "path";
  title: string;
}) {
  const data = Array.from(new Set(rows.map((b) => b[field])), (name) => ({
    name,
    value: rows.filter((b) => b[field] === name).length,
  })).sort((a, b) => b.value - a.value);
  return (
    <article>
      <h3>{title}</h3>
      <div className="distribution">
        <ResponsiveContainer width="45%" height={190}>
          <PieChart>
            <Pie
              isAnimationActive={false}
              data={data}
              dataKey="value"
              outerRadius="95%"
              innerRadius="68%"
              paddingAngle={2}
            >
              {data.map(({ name }, i) => (
                <Cell key={name} fill={colors[i % colors.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        <div className="grow">
          {data.slice(0, 6).map(({ name, value }, i) => (
            <div key={name} className="row legend">
              <i style={{ background: colors[i % colors.length] }} />
              {name}
              <b className="ml-auto">{value}</b>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
export function Charts({
  rows,
  full = false,
}: {
  rows: Issue[];
  full?: boolean;
}) {
  const [days, set] = useState(full ? 30 : 7);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = +today - (days - 1) * day;
  const selected = rows.filter((b) => b.created >= start);
  const closed = selected.filter((b) => b.resolved);
  const data = Array.from({ length: days }, (_, i) => {
    const t = start + i * day;
    const count = (n: number) => n >= t && n < t + day;
    return {
      date: new Date(t).toLocaleDateString(
        "en-US",
        days === 7 ? { weekday: "short" } : { month: "short", day: "numeric" },
      ),
      Reported: rows.filter((b) => count(b.created)).length,
      Resolved: rows.filter((b) => count(b.resolved ?? 0)).length,
    };
  });
  return (
    <>
      {full ? (
        <div className="row spread mb-4 flex-wrap">
          <span>
            Average resolution ·{" "}
            {closed.length
              ? (
                  closed.reduce((v, b) => v + (b.resolved! - b.created), 0) /
                  closed.length /
                  3600000
                ).toFixed(1) + " hours"
              : "No resolved reports in this group"}
          </span>
          <select
            aria-label="Date range"
            value={days}
            onChange={(e) => set(+e.target.value)}
          >
            {[7, 14, 30].map((n) => (
              <option key={n} value={n}>
                Last {n} days
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div className="stats">
          {metrics(rows).map((v, i) => {
            const Icon = [Bug, CircleDot, CheckCircle2, AlertOctagon][i];
            return (
              <article key={i}>
                <div className="row spread">
                  {
                    [
                      "Total bugs",
                      "Open bugs",
                      "Resolved / closed",
                      "Critical bugs",
                    ][i]
                  }
                  <Icon color={colors[[0, 3, 1, 4][i]]} />
                </div>
                <strong>{v}</strong>
              </article>
            );
          })}
        </div>
      )}
      <div className="graphs">
        <article>
          <h3>{full ? "Issue trends" : "Weekly bug trends"}</h3>
          <div className="row legend">
            <i />
            Reported
            <i className="bg-teal-500!" />
            Resolved
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={data} margin={{ top: 10, right: 20 }}>
              <CartesianGrid
                vertical={false}
                strokeDasharray="4 4"
                stroke="var(--line)"
              />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                fontSize={11}
              />
              <YAxis
                width={25}
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                fontSize={11}
              />
              <Tooltip contentStyle={{ background: "var(--card)" }} />
              {["Reported", "Resolved"].map((k, i) => (
                <Line
                  isAnimationActive={false}
                  key={k}
                  type="monotone"
                  dataKey={k}
                  dot={false}
                  stroke={colors[i]}
                  strokeWidth={3}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </article>
        {full && !selected.length ? (
          <article>No reports created in this range.</article>
        ) : (
          <>
            <Distribution
              rows={full ? selected : rows}
              field="category"
              title="Bug categories"
            />
            {full && (
              <>
                {(["severity", "browser", "path"] as const).map((field, i) => (
                  <Distribution
                    key={field}
                    rows={selected}
                    field={field}
                    title={["Severity", "Browsers", "Most affected pages"][i]}
                  />
                ))}
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
