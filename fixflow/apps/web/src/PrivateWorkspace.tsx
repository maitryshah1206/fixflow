import { useDrawer } from "./useDrawer";
import { DemoReset } from "./DemoReset";
import { useState, useRef, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Link,
  NavLink,
  Navigate,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  CircleDot,
  ChartNoAxesCombined,
  Code2,
  Settings,
  Menu,
  PanelLeft,
  X,
  LogOut,
  Plus,
  Search,
  LockKeyhole,
} from "lucide-react";
import { Brand, Button, Theme, Snippet } from "./ui";
import { Charts } from "./Charts";
import { Issues, type Update } from "./Issues";
import {
  api,
  sessionChanged,
  listIssues,
  type Project,
  type Account,
  type Ticket,
} from "./remote";
import { ProjectForm, Projects, type Run } from "./ProjectForms";
import { PrivateIssue, Editor } from "./PrivateIssue";
import "./private.css";
const demoOrigin = import.meta.env.VITE_DEMO_ORIGIN || "http://localhost:5174";
const menu = [
  "Dashboard",
  "Projects",
  "Issues",
  "Analytics",
  "Integration",
  "Settings",
];
const icons = [
  LayoutDashboard,
  FolderKanban,
  CircleDot,
  ChartNoAxesCombined,
  Code2,
  Settings,
];
const defaults = { retry: false, gcTime: 0, refetchInterval: 60000 };
export default function PrivateWorkspace() {
  const client = useQueryClient(),
    navigate = useNavigate();
  const { mobile, setMobile, drawer, trigger } = useDrawer(),
    [collapsed, setCollapsed] = useState(false),
    [search, setSearch] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const { projectId, "*": rest } = useParams();
  const [section, id] = (rest || "dashboard").split("/");
  const page = menu.findIndex((n) => n.toLowerCase() === section);
  const me = useQuery({
    ...defaults,
    queryKey: ["private", "me"],
    queryFn: () => api<Account>("/auth/me"),
  });
  const user = me.data;
  useEffect(() => {
    function restore(e: PageTransitionEvent) {
      if (e.persisted) location.reload();
    }
    window.addEventListener("pageshow", restore);
    const channel =
      typeof BroadcastChannel === "undefined"
        ? null
        : new BroadcastChannel("fixflow-accounts");
    if (channel)
      channel.onmessage = () => {
        client.clear();
        location.replace("/workspace");
      };
    return () => {
      window.removeEventListener("pageshow", restore);
      channel?.close();
    };
  }, [client]);
  const projects = useQuery({
    ...defaults,
    queryKey: ["private", user?.id, "projects"],
    enabled: !!user,
    queryFn: () => api<Project[]>("/projects"),
  });
  const list = projects.data,
    project = list?.find((p) => p.id === projectId);
  const base = "/workspace/" + projectId;
  const issues = useQuery({
    ...defaults,
    queryKey: ["private", user?.id, projectId, "issues"],
    enabled: !!project && [0, 2, 3].includes(page) && !id,
    queryFn: () => listIssues(project!),
  });
  const detail = useQuery({
    ...defaults,
    queryKey: ["private", user?.id, projectId, "ticket", id],
    enabled: !!project && page === 2 && !!id && id !== "new",
    queryFn: () => api<Ticket>("/bugs/" + encodeURIComponent(id)),
  });
  useEffect(() => {
    setMobile(false);
    setMessage("");
  }, [rest, projectId]);
  const run: Run = async (path, method, data, redirect) => {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    setMessage("");
    try {
      const result = await api<{ id: string }>(path, method, data);
      if (path === "/auth/logout") {
        sessionChanged();
        client.clear();
        location.replace("/login");
        return true;
      }
      if (path === "/projects" && method === "POST") await projects.refetch();
      if (redirect) {
        setSearch("");
        navigate(redirect(result.id));
      }
      if (path !== "/projects" || method !== "POST")
        await client.invalidateQueries({ queryKey: ["private"] });
      return true;
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Save failed. Try again.",
      );
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const logout = (
    <button
      className="row mt-auto"
      aria-label="Log out"
      onClick={() => void run("/auth/logout", "POST")}
    >
      <LogOut />
      <span>Log out</span>
    </button>
  );
  const alert = message && (
    <div className="notice" role="alert">
      {message} <button onClick={() => setMessage("")}>Dismiss</button>
    </div>
  );
  if (me.error || projects.error)
    return (
      <main className="auth">
        <article>
          <Brand />
          <p>{(me.error || projects.error)?.message}</p>
          <Button onClick={() => location.reload()}>Retry</Button>{" "}
          <Link to="/app">Open local demo</Link>
        </article>
      </main>
    );
  if (!user || !list)
    return <div className="skeleton">Checking workspace…</div>;
  if (!list.length)
    return (
      <main className="auth private">
        <div className="welcome">
          <div className="row spread mb-6">
            <Brand />
            {logout}
          </div>
          <h2>Welcome, {user.name}</h2>
          <p className="my-4">
            Your private workspace is ready. Create your first project to start
            tracking issues.
          </p>
          {alert}
          <ProjectForm run={run} />
        </div>
      </main>
    );
  if (!project || page < 0)
    return <Navigate replace to={"/workspace/" + list[0].id} />;
  const owner = project.members.some(
    (m) => m.user.id === user.id && m.role === "Owner",
  );
  const rows = issues.data ?? [];
  const update: Update = (b, delta) =>
    void run("/bugs/" + b.recordId, "PATCH", {
      status: delta.status?.replace(" ", ""),
    });
  const loadError = id ? detail.error : issues.error;
  return (
    <div
      className={
        "private shell " +
        (collapsed ? "compact " : "") +
        (mobile ? "opened" : "")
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
            className="desktop icon"
            onClick={() => setCollapsed(!collapsed)}
          >
            <PanelLeft />
          </button>
          <button
            className="mobile icon"
            aria-label="Close navigation"
            onClick={() => setMobile(false)}
          >
            <X />
          </button>
        </div>
        <nav>
          {menu.map((n, i) => {
            const Icon = icons[i];
            return (
              <NavLink
                key={n}
                end={!i}
                aria-label={n}
                title={n}
                onClick={() => {
                  setMobile(false);
                  setSearch("");
                }}
                to={base + (i ? "/" + n.toLowerCase() : "")}
              >
                <Icon />
                <span>{n}</span>
              </NavLink>
            );
          })}
        </nav>
        {logout}
      </aside>
      <div className="min-w-0" inert={mobile}>
        <div className="top row">
          <button
            className="mobile icon"
            ref={trigger}
            aria-expanded={mobile}
            aria-controls="sidebar"
            aria-label="Open navigation"
            onClick={() => setMobile(true)}
          >
            <Menu />
          </button>
          <select
            aria-label="Project"
            value={project.id}
            onChange={(e) => {
              setSearch("");
              navigate("/workspace/" + e.target.value);
            }}
          >
            {list.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <form
            className="row ml-auto"
            onSubmit={(e) => {
              e.preventDefault();
              navigate(base + "/issues");
            }}
          >
            <button aria-label="Search issues">
              <Search />
            </button>
            <input
              type="search"
              aria-label="Workspace search"
              placeholder="Search issues…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>
          <Theme />
          <Link
            className="avatar"
            aria-label={
              user.name.slice(0, 2).toUpperCase() + " · Profile settings"
            }
            to={base + "/settings"}
          >
            {user.name.slice(0, 2).toUpperCase()}
          </Link>
        </div>
        <main
          id="content"
          tabIndex={-1}
          className="content"
          key={project.id}
          aria-busy={busy}
        >
          <div className="row private-label">
            <LockKeyhole />
            {project.name} · {owner ? "Owner" : "Member"} {busy && "· Saving…"}
          </div>
          {alert}
          {!id && (
            <div className="row spread mb-6">
              <h2>{menu[page]}</h2>
              <Button asChild>
                <Link to={base + "/issues/new"}>
                  <Plus />
                  Report bug
                </Link>
              </Button>
            </div>
          )}
          {page === 1 ? (
            <Projects current={project} projects={list} me={user} run={run} />
          ) : page === 4 ? (
            <article>
              <h3>Widget installation</h3>
              <p>
                Add your website origin in Projects, then paste this script into
                the page. The public key only identifies incoming reports.
              </p>
              <Snippet widgetKey={project.widgetKey} />
              <p>
                Allowed origins ·{" "}
                {project.origins.join(", ") || "None configured"}
              </p>
              {owner && (
                <Button
                  variant="outline"
                  onClick={() => {
                    if (
                      confirm(
                        "Replace this project key? Existing snippets will need updating.",
                      )
                    )
                      void run("/projects/" + project.id + "/key", "POST");
                  }}
                >
                  Rotate widget key
                </Button>
              )}
              <div className="widget-test">
                <h3>Try a failed checkout</h3>
                <p>
                  DemoMart simulates a checkout failure. Submit a test report
                  from its widget, then open Issues to see the saved evidence.
                </p>
                {project.origins.includes(demoOrigin) ? (
                  <div className="row flex-wrap">
                    <Button asChild>
                      <a
                        target="_blank"
                        rel="noreferrer"
                        href={demoOrigin + "/checkout#" + project.widgetKey}
                      >
                        Open DemoMart ↗
                      </a>
                    </Button>
                    <a
                      className="textlink"
                      target="_blank"
                      rel="noreferrer"
                      href={demoOrigin + "/#" + project.widgetKey}
                    >
                      Browse catalog ↗
                    </a>
                  </div>
                ) : owner ? (
                  <Button
                    disabled={busy}
                    onClick={() =>
                      void run("/projects/" + project.id, "PATCH", {
                        origins: [...project.origins, demoOrigin],
                      })
                    }
                  >
                    Allow {demoOrigin}
                  </Button>
                ) : (
                  <p>Ask the owner to allow {demoOrigin} first.</p>
                )}
              </div>
              {owner && <DemoReset key={project.id} id={project.id} />}
            </article>
          ) : page === 5 ? (
            <article>
              <h3>{user.name}</h3>
              <p>{user.email}</p>
              <div className="row mb-6">
                Theme <Theme />
              </div>
              <Link className="textlink" to="/app">
                Explore local demo
              </Link>
            </article>
          ) : id === "new" ? (
            <Editor
              project={project}
              run={run}
              close={() => navigate(base + "/issues")}
            />
          ) : loadError ? (
            <article role="alert">
              {loadError.message}{" "}
              <Link className="textlink" to={base}>
                Back to dashboard
              </Link>
            </article>
          ) : id ? (
            detail.data && detail.data.projectId === project.id ? (
              <PrivateIssue
                key={id}
                ticket={detail.data}
                project={project}
                owner={owner}
                run={run}
              />
            ) : (
              <p>
                {detail.isPending
                  ? "Loading issue…"
                  : "Issue unavailable in this project."}
              </p>
            )
          ) : issues.isPending ? (
            <div className="skeleton">Loading issues…</div>
          ) : !rows.length ? (
            <article>
              <h3>No issues yet</h3>
              <p>
                Report the first bug for {project.name} to start tracking
                activity and trends.
              </p>
              <Link className="textlink" to={base + "/issues/new"}>
                Create an issue →
              </Link>
            </article>
          ) : (
            <>
              {page !== 2 && (
                <Charts base={base} rows={rows} full={page === 3} />
              )}
              {page !== 3 && (
                <Issues
                  base={base}
                  rows={rows}
                  update={update}
                  recent={page === 0}
                  q={page === 0 ? "" : search}
                  search={setSearch}
                />
              )}
              {page === 0 && (
                <article>
                  <h3>Recently updated</h3>
                  {[...rows]
                    .sort((a, b) => b.updated! - a.updated!)
                    .slice(0, 5)
                    .map((b) => (
                      <Link
                        className="member row spread"
                        key={b.id}
                        to={base + "/issues/" + b.recordId}
                      >
                        {b.id} · {b.title}
                        <small>{b.status}</small>
                      </Link>
                    ))}
                </article>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
