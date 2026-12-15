import type { Issue } from "./data";
export type Account = { id: string; name: string; email: string };
export type Project = {
  id: string;
  name: string;
  origins: string[];
  widgetKey: string;
  members: { role: "Owner" | "Member"; user: Account }[];
  _count: { bugs: number };
};
import type { Analysis, Candidate, Related } from "@fixflow/shared/analysis";
export type Ticket = {
  analysisMode: "mock" | "openai";
  analysisInput?: unknown;
  analysis: { mode: string; result: Analysis; updatedAt: string } | null;
  links: Related[];
  candidates: Candidate[];
  context?: { evidence: import("@fixflow/shared/privacy").Evidence } | null;
  projectId: string;
  id: string;
  number: number;
  title: string;
  description: string;
  category: string;
  severity: Issue["severity"];
  priority: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  steps: string[];
  expected: string | null;
  actual: string | null;
  resolution: string | null;
  reporter: { name: string } | null;
  assignee: { name: string; id: string } | null;
  history: { id: string; event: string; createdAt: string }[];
  comments: { id: string; body: string; author: { name: string } }[];
};
export async function api<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const response = await fetch("/api" + path, {
    method,
    credentials: "same-origin",
    headers: { "X-FixFlow": "1", "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 204) return undefined as T;
  const json = await response.json().catch(() => null);
  if (response.status === 401 && location.pathname.startsWith("/workspace"))
    location.replace("/login");
  if (!response.ok || !json)
    throw new Error(
      json?.error || "Cannot reach FixFlow. Check the API and PostgreSQL.",
    );
  return json;
}
export const displayStatus = (s: string) =>
  s.replace(/^In(Progress|Review)$/, "In $1") as Issue["status"];
export async function listIssues(project: Project) {
  const rows: Issue[] = [];
  let page = 1;
  for (;;) {
    const { items, total } = await api<{ items: Ticket[]; total: number }>(
      "/projects/" + project.id + "/bugs?size=100&page=" + page++,
    );
    for (const t of items)
      rows.push({
        id: "FIX-" + t.number,
        recordId: t.id,
        source: t.context?.evidence.source ?? (t.context ? "widget" : "manual"),
        failures: t.context?.evidence.failures ?? [],
        errors: t.context?.evidence.errors ?? [],
        title: t.title,
        description: t.description,
        severity: t.severity,
        status: displayStatus(t.status),
        category: t.category,
        project: project.name,
        browser: t.context?.evidence.browser ?? "Not captured",
        path: t.context?.evidence.path ?? "Not captured",
        error: "",
        created: Date.parse(t.createdAt),
        updated: Date.parse(t.updatedAt),
        resolved: t.resolvedAt ? Date.parse(t.resolvedAt) : undefined,
        assignee: t.assignee?.name ?? "Unassigned",
        comments: [],
        history: [],
      });
    if (!items.length || rows.length >= total) return rows;
  }
}
export function sessionChanged() {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel("fixflow-accounts");
  channel.postMessage("changed");
  channel.close();
}
