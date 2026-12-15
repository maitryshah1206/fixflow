import { useState } from "react";
import { InsightPanel, Matches } from "./Insights";
import { TechnicalContext } from "./Evidence";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  MessageCircle,
  History,
} from "lucide-react";
import { levels, statuses } from "./data";
import { displayStatus, type Ticket, type Project } from "./remote";
import type { Run } from "./ProjectForms";
import { Button } from "./ui";
export function Editor({
  project,
  run,
  ticket,
  close,
}: {
  project: Project;
  run: Run;
  ticket?: Ticket;
  close: () => void;
}) {
  return (
    <article>
      <h3>{ticket ? "Edit issue" : "Report a bug"}</h3>
      <p>
        {project.name} · Visible to project members. Leave out passwords and
        personal information.
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const fields = Object.fromEntries(new FormData(e.currentTarget));
          const body = {
            ...fields,
            assigneeId: fields.assigneeId || null,
            priority: Number(fields.priority),
            steps: String(fields.steps)
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean),
          };
          if (ticket) {
            const previous: Record<string, unknown> = {
              ...ticket,
              assigneeId: ticket.assignee?.id ?? null,
            };
            const changes = Object.fromEntries(
              Object.entries(body).filter(
                ([key, value]) =>
                  JSON.stringify(value) !== JSON.stringify(previous[key] ?? ""),
              ),
            );
            if (
              !Object.keys(changes).length ||
              (await run("/bugs/" + ticket.id, "PATCH", changes))
            )
              close();
          } else
            await run(
              "/projects/" + project.id + "/bugs",
              "POST",
              body,
              (id) => "/workspace/" + project.id + "/issues/" + id,
            );
        }}
      >
        <label>
          Title
          <input
            name="title"
            required
            maxLength={140}
            defaultValue={ticket?.title}
            placeholder="Checkout fails after applying coupon"
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            required
            maxLength={3000}
            defaultValue={ticket?.description}
          />
        </label>
        <div className="fieldgrid">
          <label>
            Severity
            <select name="severity" defaultValue={ticket?.severity ?? "Medium"}>
              {levels.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Priority
            <select name="priority" defaultValue={ticket?.priority ?? 2}>
              {[1, 2, 3, 4].map((n) => (
                <option value={n} key={n}>
                  P{n}
                </option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select name="status" defaultValue={ticket?.status ?? "Open"}>
              {statuses.map((s) => (
                <option value={s.replace(" ", "")} key={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label>
            Category
            <input
              name="category"
              defaultValue={ticket?.category ?? "Other"}
              required
              maxLength={60}
            />
          </label>
          <label>
            Assignee
            <select name="assigneeId" defaultValue={ticket?.assignee?.id ?? ""}>
              <option value="">Unassigned</option>
              {project.members.map(({ user }) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <details>
          <summary>Reproduction and behavior</summary>
          <label>
            Steps (one per line)
            <textarea name="steps" defaultValue={ticket?.steps.join("\n")} />
          </label>
          <label>
            Expected behavior
            <textarea
              name="expected"
              maxLength={3000}
              defaultValue={ticket?.expected ?? ""}
            />
          </label>
          <label>
            Actual behavior
            <textarea
              name="actual"
              maxLength={3000}
              defaultValue={ticket?.actual ?? ""}
            />
          </label>
        </details>
        <label>
          Resolution
          <textarea
            name="resolution"
            maxLength={3000}
            defaultValue={ticket?.resolution ?? ""}
          />
        </label>
        <div className="row">
          <Button>{ticket ? "Save issue" : "Create issue"}</Button>
          <Button type="button" variant="outline" onClick={close}>
            Cancel
          </Button>
        </div>
      </form>
    </article>
  );
}
export function PrivateIssue({
  ticket: t,
  project,
  owner,
  run,
}: {
  ticket: Ticket;
  project: Project;
  owner: boolean;
  run: Run;
}) {
  const [edit, setEdit] = useState(false);
  const back = "/workspace/" + project.id + "/issues",
    path = "/bugs/" + t.id;
  if (edit)
    return (
      <Editor
        ticket={t}
        project={project}
        run={run}
        close={() => setEdit(false)}
      />
    );
  return (
    <>
      <Link to={back} className="textlink">
        <ArrowLeft />
        All issues
      </Link>
      <div className="row flex-wrap my-5">
        <small>
          {project.name} / FIX-{t.number}
        </small>
        <span className={"badge " + t.severity}>{t.severity}</span>
        <span className="badge">{t.category}</span>P{t.priority}
        <select
          aria-label="Issue status"
          value={t.status}
          onChange={(e) => void run(path, "PATCH", { status: e.target.value })}
        >
          {statuses.map((s) => (
            <option key={s} value={s.replace(" ", "")}>
              {s}
            </option>
          ))}
        </select>
        <Button variant="outline" onClick={() => setEdit(true)}>
          <Pencil />
          Edit issue
        </Button>
        {owner && (
          <Button
            className="danger"
            variant="outline"
            onClick={() => {
              if (confirm("Permanently delete FIX-" + t.number + "?"))
                void run(path, "DELETE", undefined, () => back);
            }}
          >
            <Trash2 />
            Delete issue
          </Button>
        )}
      </div>
      <h2>{t.title}</h2>
      <p>
        {displayStatus(t.status)} · Reported by{" "}
        {t.reporter?.name ??
          (t.context?.evidence.source === "demomart"
            ? "DemoMart visitor"
            : t.context
              ? "website visitor"
              : "unknown")}{" "}
        on {new Date(t.createdAt).toLocaleString()} · Assigned to{" "}
        {t.assignee?.name ?? "nobody"}
      </p>
      <div className="detail">
        <div>
          <article>
            <h3>Report</h3>
            <p className="whitespace-pre-wrap">{t.description}</p>
            {!!t.steps.length && (
              <>
                <b>Reproduction</b>
                <ol className="list-decimal pl-6 my-3">
                  {t.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </>
            )}
            {[
              ["Expected", t.expected],
              ["Actual", t.actual],
              ["Resolution", t.resolution],
            ].map(
              ([label, value]) =>
                value && (
                  <div key={label}>
                    <b>{label}</b>
                    <p className="whitespace-pre-wrap">{value}</p>
                  </div>
                ),
            )}
          </article>
          {t.context?.evidence.version === 1 && (
            <TechnicalContext value={t.context.evidence} />
          )}
          <InsightPanel ticket={t} run={run} />
          <article>
            <h3 className="row">
              <MessageCircle />
              Discussion
            </h3>
            {t.comments.map((c) => (
              <p key={c.id} className="whitespace-pre-wrap">
                <b>{c.author.name}</b> · {c.body}
              </p>
            ))}
            <form
              className="mt-4"
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget;
                if (
                  await run(path + "/comments", "POST", {
                    body: new FormData(form).get("body"),
                  })
                )
                  form.reset();
              }}
            >
              <textarea
                aria-label="Comment"
                placeholder="Add a comment"
                name="body"
                required
                maxLength={3000}
              />
              <Button>Post comment</Button>
            </form>
          </article>
        </div>
        <div>
          <Matches ticket={t} run={run} />
          <article>
            <h3 className="row">
              <History />
              Activity
            </h3>
            {t.history
              .slice()
              .reverse()
              .map((h) => (
                <p key={h.id}>
                  {h.event}
                  <br />
                  <small>{new Date(h.createdAt).toLocaleString()}</small>
                </p>
              ))}
          </article>
        </div>
      </div>
    </>
  );
}
