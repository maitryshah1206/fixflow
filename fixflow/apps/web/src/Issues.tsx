import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Sparkles,
  Terminal,
  MessageCircle,
  History,
} from "lucide-react";
import { type Issue, levels, statuses, filterIssues, mock } from "./data";
import { Button } from "./ui";
export type Update = (b: Issue, change: Partial<Issue>, event: string) => void;
const date = (n: number) =>
  new Date(n).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
function Status({ b, update }: { b: Issue; update: Update }) {
  return (
    <select
      aria-label={"Status " + b.id}
      value={b.status}
      onChange={(e) => {
        const status = e.target.value as Issue["status"];
        update(
          b,
          {
            status,
            resolved: ["Resolved", "Closed"].includes(status)
              ? (b.resolved ?? Date.now())
              : undefined,
          },
          "Moved to " + status,
        );
      }}
    >
      {statuses.map((s) => (
        <option key={s}>{s}</option>
      ))}
    </select>
  );
}
export function Issues({
  rows,
  update,
  recent = false,
  base = "/app",
  q = "",
  search,
}: {
  rows: Issue[];
  update: Update;
  recent?: boolean;
  base?: string;
  q?: string;
  search?: (s: string) => void;
}) {
  const [status, setStatus] = useState(""),
    [level, setLevel] = useState(""),
    [sort, setOrder] = useState("Newest"),
    [page, setPage] = useState(0);
  const items = filterIssues(rows, q, status, level).sort((a, b) =>
    sort === "Severity"
      ? levels.indexOf(a.severity) - levels.indexOf(b.severity)
      : (sort === "Newest" ? 1 : -1) * (b.created - a.created),
  );
  const size = recent ? 5 : 8,
    last = Math.max(0, Math.ceil(items.length / size) - 1),
    current = Math.min(last, page);
  return (
    <article className="tablecard">
      {recent ? (
        <div className="row spread">
          <h3>Recent issues</h3>
          <Link className="textlink" to={base + "/issues"}>
            View all →
          </Link>
        </div>
      ) : (
        <div className="row flex-wrap">
          <input
            aria-label="Filter issues"
            className="grow"
            placeholder="Search title, description or ID"
            value={q}
            onChange={(e) => {
              search?.(e.target.value);
              setPage(0);
            }}
          />
          <select
            aria-label="Filter status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            aria-label="Filter severity"
            value={level}
            onChange={(e) => {
              setLevel(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All severities</option>
            {levels.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            aria-label="Sort"
            value={sort}
            onChange={(e) => {
              setOrder(e.target.value);
              setPage(0);
            }}
          >
            {["Newest", "Oldest", "Severity"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      )}
      <div
        className="overflow-x-auto"
        role="region"
        aria-label="Scrollable issues"
        tabIndex={0}
      >
        <table aria-label="Issues">
          <thead>
            <tr>
              {["Issue", "Severity", "Status", "Assignee", "Created"].map(
                (t) => (
                  <th key={t}>{t}</th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {items.slice(current * size, current * size + size).map((b) => (
              <tr key={b.id}>
                <td>
                  <Link to={base + "/issues/" + (b.recordId ?? b.id)}>
                    <small>{b.id}</small>
                    {b.title}
                  </Link>
                </td>
                <td>
                  <span className={"badge " + b.severity}>{b.severity}</span>
                </td>
                <td>
                  <Status b={b} update={update} />
                </td>
                <td>{b.assignee}</td>
                <td>{date(b.created)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!items.length && (
        <p>No matching issues. Try a shorter search or clear the filters.</p>
      )}
      {!recent && (
        <div className="row justify-end mt-4">
          <small>
            {items.length} results · Page {current + 1} of {last + 1}
          </small>
          <Button
            variant="outline"
            disabled={!current}
            onClick={() => setPage(current - 1)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            disabled={current === last}
            onClick={() => setPage(current + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </article>
  );
}
export function Detail({
  b,
  rows,
  update,
}: {
  b: Issue;
  rows: Issue[];
  update: Update;
}) {
  const a = mock(b),
    related = rows
      .filter(
        (r) =>
          r.id !== b.id && (b.path === r.path || b.category === r.category),
      )
      .slice(0, 3);
  return (
    <>
      <Link className="textlink" to="/app/issues">
        <ArrowLeft /> All issues
      </Link>
      <div className="row flex-wrap my-5">
        <small>
          {b.project} / {b.id}
        </small>
        <span className={"badge " + b.severity}>{b.severity}</span>
        <Status b={b} update={update} />
      </div>
      <h2>{b.title}</h2>
      <p>
        Reported by Alex Chen · {new Date(b.created).toLocaleString()} ·
        Assigned to {b.assignee} · Updated{" "}
        {new Date(b.updated ?? b.created).toLocaleString()}
      </p>
      <div className="detail">
        <div>
          <article>
            <h3>Report</h3>
            <p>{b.description}</p>
            <h3 className="row">
              <Terminal />
              Technical evidence · Sample
            </h3>
            {b.path === "/" ? (
              <p>No automatic capture in this demo.</p>
            ) : (
              <>
                <p>
                  {b.browser} · {b.path}
                </p>
                <pre className="mono">{b.error}</pre>
              </>
            )}
          </article>
          <article className="insights">
            <h3 className="row">
              <Sparkles />
              AI insights · Mock
            </h3>
            <p>Template suggestions · Verify before acting</p>
            <b>Suggested reproduction</b>
            <ol>
              {a.reproductionSteps.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
            <b>Expected</b>
            <p>{a.expectedBehavior}</p>
            <b>Possible cause</b>
            <p>{a.possibleRootCauses}</p>
            <b>Investigation</b>
            <p>{a.suggestedInvestigation}</p>
            <b>Test idea</b>
            <p>{a.suggestedTestCases}</p>
            <b>Missing information</b>
            <p>{a.missingInformation}</p>
          </article>
          <article>
            <h3 className="row">
              <MessageCircle />
              Discussion
            </h3>
            {b.comments.map((c, i) => (
              <p key={i}>{c}</p>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = e.currentTarget;
                const c = String(new FormData(f).get("comment")).trim();
                if (c) {
                  update(
                    b,
                    { comments: [...b.comments, "Alex · " + c] },
                    "Added a comment",
                  );
                  f.reset();
                }
              }}
            >
              <textarea
                name="comment"
                required
                maxLength={500}
                placeholder="Add a demo comment"
                aria-label="Comment"
              />
              <Button>Post comment</Button>
            </form>
          </article>
        </div>
        <div>
          <article>
            <h3>Similar issues</h3>
            <p>Same page or category</p>
            {related.length
              ? related.map((r) => (
                  <Link
                    className="block py-3"
                    key={r.id}
                    to={"/app/issues/" + r.id}
                  >
                    <small>{r.id}</small> {r.title}
                  </Link>
                ))
              : "No matches yet."}
          </article>
          <article>
            <h3 className="row">
              <History /> Activity
            </h3>
            {b.history
              .slice()
              .reverse()
              .map((h, i) => (
                <p key={i}>• {h}</p>
              ))}
          </article>
        </div>
      </div>
    </>
  );
}
