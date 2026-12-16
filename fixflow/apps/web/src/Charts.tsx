import { summarize } from "./analytics";
import { Link } from "react-router-dom";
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
import { metrics, type Issue } from "./data";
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
  rows = rows.filter((b) => b[field] && b[field] !== "Not captured");
  if (!rows.length)
    return (
      <article>
        <h3>{title}</h3>No captured data.
      </article>
    );
  const data = Array.from(new Set(rows.map((b) => b[field])), (name) => ({
    name,
    value: rows.filter((b) => b[field] === name).length,
  })).sort((a, b) => b.value - a.value);
  if (data.length > 6)
    data.splice(5, data.length - 5, {
      name: "Remaining (" + (data.length - 5) + ")",
      value: data.slice(5).reduce((n, v) => n + v.value, 0),
    });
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
  base,
}: {
  rows: Issue[];
  full?: boolean;
  base?: string;
}) {
  const [days, set] = useState(full ? 30 : 7);
  const [source, choose] = useState("all");
  const { selected, closed, data, average, failures } = summarize(
    rows,
    days,
    source,
  );
  return (
    <>
      {full ? (
        <>
          <div className="row spread mb-4 flex-wrap">
            <span>Reported by creation date · Resolved by resolution date</span>
            {base && (
              <select
                aria-label="Report source"
                value={source}
                onChange={(e) => choose(e.target.value)}
              >
                <option value="all">All sources</option>
                <option value="manual">Manual</option>
                <option value="widget">Other widgets</option>
                <option value="demomart">DemoMart</option>
              </select>
            )}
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
          <div className="stats">
            {[
              ["Reports", selected.length],
              ["Resolved", closed.length],
              [
                "Average resolution",
                average == null
                  ? "—"
                  : average < 3600000
                    ? Math.round(average / 60000) + " min"
                    : (average / 3600000).toFixed(1) + " h",
              ],
              [
                "With failed requests",
                selected.filter((b) => b.failures?.length).length,
              ],
            ].map(([label, value]) => (
              <article key={label}>
                {label}
                <strong>{value}</strong>
              </article>
            ))}
          </div>
        </>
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
                  dot={full ? { r: 2 } : false}
                  strokeDasharray={i ? "6 4" : undefined}
                  stroke={colors[i]}
                  strokeWidth={3}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
          <details className="mt-2">
            <summary className="textlink cursor-pointer">Daily counts</summary>
            <table
              aria-label="Daily issue trends"
              style={{ minWidth: 0, width: "100%" }}
            >
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Reported</th>
                  <th>Resolved</th>
                </tr>
              </thead>
              <tbody>
                {data.map((d) => (
                  <tr key={d.date}>
                    <th scope="row">{d.date}</th>
                    <td>{d.Reported}</td>
                    <td>{d.Resolved}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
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
                <article>
                  <h3>Failed requests</h3>
                  <p className="mb-3 text-sm">
                    Distinct reports per request ·{" "}
                    {selected.filter((b) => b.errors?.length).length} reports
                    with JS errors
                  </p>
                  {!failures.length
                    ? "No failed requests captured."
                    : failures.map(([label, bugs]) => (
                        <details className="my-3 break-all" key={label}>
                          <summary className="cursor-pointer">
                            {label} ({bugs.length})
                          </summary>
                          {bugs.map((b) => (
                            <Link
                              key={b.id}
                              className="textlink block py-1"
                              to={base + "/issues/" + b.recordId}
                            >
                              {b.id} · {b.title}
                            </Link>
                          ))}
                        </details>
                      ))}
                </article>
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
