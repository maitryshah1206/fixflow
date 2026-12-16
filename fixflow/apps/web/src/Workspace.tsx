import { useDrawer } from "./useDrawer";
import { useState, useRef } from "react";
import { NavLink, Link, useNavigate, useParams } from "react-router-dom";
import {
  PanelLeft,
  LayoutDashboard,
  FolderKanban,
  CircleDot,
  ChartNoAxesCombined,
  Code2,
  Settings,
  Search,
  Plus,
  LogOut,
  Menu,
  History,
  X,
} from "lucide-react";
import { Brand, Button, Theme, Snippet } from "./ui";
import {
  useIssues,
  sample,
  projects,
  levels,
  report,
  type Issue,
} from "./data";
import { Charts } from "./Charts";
import { Issues, Detail, type Update } from "./Issues";
const pages = [
  "Dashboard",
  "Projects",
  "Issues",
  "Analytics",
  "Integration",
  "Settings",
];
export default function Workspace() {
  const { rows, save, failed } = useIssues(),
    navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false),
    { mobile, setMobile, drawer, trigger } = useDrawer(),
    [query, setQuery] = useState(""),
    [selected, setSelected] = useState(projects[0]),
    [error, setError] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  const [path, id] = (useParams()["*"] || "").split("/");
  const page = pages.findIndex(
    (p) => p.toLowerCase() === (path || "dashboard"),
  );
  if (failed)
    return (
      <p role="alert">
        Demo storage unavailable. Enable browser storage or free up space and
        reload.
      </p>
    );
  if (!rows)
    return (
      <div className="skeleton" role="status">
        Loading sample workspace…
      </div>
    );
  const b = page === 2 ? rows.find((b) => b.id === id) : undefined;
  const project = b?.project ?? selected;
  const list = rows.filter((r) => r.project === project);
  const activity = list
    .slice()
    .sort((a, b) => (b.updated ?? b.created) - (a.updated ?? a.created));
  const update: Update = (issue, change, event) =>
    save(
      rows.map((r) =>
        r.id === issue.id
          ? {
              ...r,
              ...change,
              updated: Date.now(),
              history: [...r.history, event],
            }
          : r,
      ),
    );
  function choose(name: string) {
    setSelected(name);
    setQuery("");
    navigate("/app");
  }
  return (
    <div
      className={
        "shell " + (collapsed ? "compact " : "") + (mobile ? "opened" : "")
      }
    >
      <a className="skip" href="#content" hidden={mobile}>
        Skip to content
      </a>
      {mobile && (
        <button
          className="scrim"
          tabIndex={-1}
          aria-label="Dismiss menu"
          onClick={() => setMobile(false)}
        />
      )}
      <aside
        ref={drawer}
        id="sidebar"
        role={mobile ? "dialog" : undefined}
        aria-modal={mobile || undefined}
        aria-label="Workspace navigation"
      >
        <div className="row spread">
          <Brand />
          <button
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="icon desktop"
            onClick={() => setCollapsed(!collapsed)}
          >
            <PanelLeft />
          </button>
          <button
            className="icon mobile"
            aria-label="Close navigation"
            onClick={() => setMobile(false)}
          >
            <X />
          </button>
        </div>
        <nav>
          {pages.map((p, i) => {
            const Icon = [
              LayoutDashboard,
              FolderKanban,
              CircleDot,
              ChartNoAxesCombined,
              Code2,
              Settings,
            ][i];
            return (
              <NavLink
                end={!i}
                aria-label={p}
                title={p}
                key={p}
                onClick={() => {
                  setMobile(false);
                  setSelected(project);
                  setQuery("");
                }}
                to={"/app" + (i ? "/" + p.toLowerCase() : "")}
              >
                <Icon />
                <span>{p}</span>
              </NavLink>
            );
          })}
        </nav>
        <Link aria-label="Exit demo" className="row mt-auto" to="/">
          <LogOut />
          <span>Exit demo</span>
        </Link>
      </aside>
      <div className="min-w-0" inert={mobile}>
        <div className="top row">
          <button
            ref={trigger}
            aria-expanded={mobile}
            aria-controls="sidebar"
            aria-label="Open navigation"
            className="mobile icon"
            onClick={() => setMobile(true)}
          >
            <Menu />
          </button>
          <select
            aria-label="Project"
            value={project}
            onChange={(e) => choose(e.target.value)}
          >
            {projects.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <form
            className="row ml-auto"
            onSubmit={(e) => {
              e.preventDefault();
              setSelected(project);
              navigate("/app/issues");
            }}
          >
            <button aria-label="Search issues">
              <Search />
            </button>
            <input
              type="search"
              aria-label="Workspace search"
              placeholder="Search issues…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </form>
          <Theme />
          <Link
            aria-label="AC · Profile settings"
            className="avatar"
            to="/app/settings"
          >
            AC
          </Link>
        </div>
        <main id="content" tabIndex={-1} className="content">
          <div className="demo">Local demo · Sample data · Mock AI</div>
          {b ? (
            <Detail key={b.id} b={b} rows={list} update={update} />
          ) : (
            <>
              <div className="row spread mb-6">
                <h2>{pages[page] ?? "Page not found"}</h2>
                <Button
                  onClick={(event) => {
                    event.currentTarget.focus();
                    setError("");
                    modal.current?.showModal();
                  }}
                >
                  <Plus />
                  Report bug
                </Button>
              </div>
              {page === 0 && (
                <>
                  <Charts rows={list} />
                  <Issues rows={list} recent update={update} />
                  <article>
                    <h3 className="row">
                      <History />
                      Recent activity
                    </h3>
                    {activity.slice(0, 4).map((b) => (
                      <p key={b.id}>
                        <Link to={"/app/issues/" + b.id}>{b.id}</Link> ·{" "}
                        {b.history.at(-1)} · {b.title}
                      </p>
                    ))}
                  </article>
                </>
              )}
              {page === 1 &&
                projects.map((p) => (
                  <article key={p}>
                    <h3>{p}</h3>
                    <p>
                      {rows.filter((r) => r.project === p).length} issues ·
                      Sample project
                    </p>
                    <Button variant="outline" onClick={() => choose(p)}>
                      Open project
                    </Button>
                  </article>
                ))}
              {page === 2 && (
                <Issues
                  rows={list}
                  q={query}
                  search={setQuery}
                  update={update}
                />
              )}
              {page === 3 && <Charts rows={list} full />}
              {page === 4 && (
                <article>
                  <h3>{project} · Installation preview</h3>
                  <p>
                    Example origin ·{" "}
                    {import.meta.env.VITE_DEMO_ORIGIN ||
                      "http://localhost:5174"}
                  </p>
                  <Snippet project={project} />
                  <p>
                    Public project keys identify incoming reports. Never place
                    private credentials in your HTML.
                  </p>
                </article>
              )}
              {page === 5 && (
                <>
                  <article>
                    <h3>Sample profile</h3>
                    <p>Alex Chen · sample@example.invalid</p>
                    <div className="row">
                      Toggle light or dark theme <Theme />
                    </div>
                  </article>
                  <article>
                    <h3>Reset sample workspace</h3>
                    <p>
                      Restore both projects and remove local reports and
                      comments.
                    </p>
                    <Button
                      variant="outline"
                      onClick={() => {
                        if (
                          confirm(
                            "Replace all local demo changes with the original samples?",
                          )
                        ) {
                          save(sample());
                          choose(projects[0]);
                        }
                      }}
                    >
                      Reset demo data
                    </Button>
                  </article>
                </>
              )}
            </>
          )}
        </main>
      </div>
      <dialog ref={modal} aria-labelledby="reportTitle">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            const result = report.safeParse(
              Object.fromEntries(new FormData(f)),
            );
            if (!result.success) {
              setError("Enter at least five characters.");
              return;
            }
            const issue: Issue = {
              ...result.data,
              id: "FIX-" + (1 + Math.max(...rows.map((r) => +r.id.slice(4)))),
              title: result.data.description.slice(0, 72),
              project,
              status: "Open",
              created: Date.now(),
              assignee: "Unassigned",
              category: "Other",
              path: "/",
              error: "No capture",
              browser: "Unknown",
              comments: [],
              history: ["Created in local demo"],
            };
            save([issue, ...rows]);
            f.reset();
            modal.current?.close();
            setSelected(project);
            setQuery("");
            navigate("/app/issues/" + issue.id);
          }}
        >
          <div className="row spread">
            <h3 id="reportTitle">Report bug · {project}</h3>
            <button
              type="button"
              aria-label="Close"
              onClick={() => modal.current?.close()}
            >
              <X />
            </button>
          </div>
          <p>Local demo only. Use synthetic details.</p>
          <label>
            Description
            <textarea name="description" required maxLength={600} />
          </label>
          <label>
            Severity
            <select name="severity" defaultValue="Medium">
              {levels.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <span role="alert">{error}</span>
          <Button>Create issue</Button>
        </form>
      </dialog>
    </div>
  );
}
