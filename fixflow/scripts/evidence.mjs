import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const dir = resolve("docs/submission");
const read = (file) =>
  readFileSync(resolve(dir, file), "utf8").replaceAll("\r", "");
const csv = (file) =>
  read(file)
    .trim()
    .split("\n")
    .slice(1)
    .map((row) => row.split(","));
const turns = csv("turns.csv"),
  records = csv("responses.csv"),
  tools = csv("tools.csv");
const sum = (rows, i) => rows.reduce((s, r) => s + Number(r[i]), 0);
const fmt = (n) => Number(n).toLocaleString("en-US");
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const chat = read("conversation.md")
  .trim()
  .split(/^## (?=\d+ · (?:User|Codex reply|Codex update) · 20)/m)
  .slice(1);
assert.equal(chat.length, 126);
const cues = read("FixFlow-Demo.srt").trim().split("\n\n");
assert.equal(cues.length, 36);
let lastEnd = 0;
for (const [i, cue] of cues.entries()) {
  const [number, range, ...body] = cue.split("\n");
  assert.equal(Number(number), i + 1);
  const [start, end] = range
    .split(" --> ")
    .map((time) => Date.parse("1970-01-01T" + time.replace(",", ".") + "Z"));
  assert(
    start >= lastEnd && end > start && end <= 180000 && body.join("").trim(),
  );
  lastEnd = end;
}
for (const [n, , , end, , model, effort, count, calls, ...tokens] of turns) {
  const rows = records.filter((r) => r[0] === n);
  assert.equal(rows.length, +count);
  assert.equal(tools.filter((r) => r[0] === n).length, +calls);
  assert(
    rows.every(
      (r) =>
        r[2] === model &&
        r[3] === effort &&
        r[1] <= end &&
        +r[4] + +r[6] === +r[8],
    ),
  );
  tokens.forEach((v, i) => assert.equal(sum(rows, i + 4), +v));
}
const repo = "https://github.com/maitryshah1206/fixflow";
const stages = [
  [
    "Understand",
    "Turn 1 · Problem statement",
    "A shopper reports a failure without the request details. Defined what evidence can safely travel with a ticket.",
    "1c190f9",
    "PROBLEM_STATEMENT.md",
  ],
  [
    "Plan",
    "Turn 1 · Architecture and roadmap",
    "Split the work into seven implementation phases. Planned the public reporting boundary separately from the private workspace.",
    "1c190f9",
    "ROADMAP.md",
  ],
  [
    "Build",
    "Turns 2–5 · Working software",
    "Added cookie sessions, project membership, consent-based reporting, structured analysis, pg_trgm matching and DemoMart.",
    "1a1fc8d",
    "ARCHITECTURE.md",
  ],
  [
    "Test",
    "Turns 6–7 and 13 · Rehearsals",
    "The compiled rehearsal passed 35 Vitest checks and 17 browser cases. A private Edge session later verified the hosted flow and a second login.",
    "ec39416",
    "TESTING.md",
  ],
  [
    "Review",
    "Turns 6 and 11–12 · Privacy and routing",
    "Reviewed widget redaction and keyboard access. Reproduced the registration 403 and kept the exact origin guard while redirecting deployment pages.",
    "48930eb",
    "CODE_REVIEW.md",
  ],
  [
    "Document",
    "Turns 1–15 · Engineering record",
    "Recorded API contracts, tradeoffs, failures, recovery steps and outstanding checks in the project journal.",
    "b552bf3",
    "CODEX_JOURNAL.md",
  ],
  [
    "Ship",
    "Turns 8–12 · Live verification",
    "Applied two Neon migrations. Verified the Render API, both Vercel sites, origin rejection and routing. The release uses mock analysis.",
    "b552bf3",
    "DEPLOYMENT.md",
  ],
  [
    "Automate",
    "Turns 7–10 · GitHub Actions",
    "Configured clean installation, repeat seeding, checks, builds and Playwright with disposable PostgreSQL. Production promotion remains manual.",
    "ec39416",
    "../.github/workflows/ci.yml",
  ],
];
const page = (label, title, body) =>
  '<section><div class="label">FIXFLOW &nbsp; / &nbsp; ' +
  label +
  "</div><h1>" +
  title +
  "</h1>" +
  body +
  "</section>";
let html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>FixFlow | Codex Evidence Pack</title><style>
@page{size:A4;margin:16mm 16mm 19mm}
body{margin:0;font:11pt/1.45 "Segoe UI",Arial;color:#17213b}
section{break-before:page}section:first-child{break-before:auto}
.label,h3{font-size:10pt;color:#4338ca;font-weight:700;letter-spacing:1.3px}h1{font-size:27pt;line-height:1.12;letter-spacing:-1px;margin:10px 0 22px}h2{font-size:16pt;margin:22px 0 8px}
p{margin:7px 0 12px}a{color:#4338ca}img{width:100%;height:auto;max-height:196mm;object-fit:contain}
aside{padding:16px;background:#eef2ff;border-left:4px solid #4f46e5;margin:16px 0}
article{break-inside:avoid;border-top:1px solid #ccd2df;padding:8px 0;font-size:10pt}article b{color:#4338ca;font-size:12pt}article p{margin:2px 0}
table{border-collapse:collapse;width:100%;font-size:9pt}td,th{padding:6px 3px;text-align:right;border-bottom:1px solid #dedfea}td:nth-child(2),th:nth-child(2){text-align:left}th{background:#eef2ff}
h3,h2{break-after:avoid}pre{font:9.7pt/1.4 "Segoe UI",Arial;white-space:pre-wrap;overflow-wrap:anywhere;orphans:3;widows:3}small{color:#475569}h3{border-top:1px solid #cbd5e1;padding-top:10px;letter-spacing:0}
</style><body>`;
html += page(
  "GEEKSFORGEEKS HACKATHON &nbsp; / &nbsp; 15–16 DEC 2026",
  "Codex Evidence Pack",
  `<aside>
<b>Project Title</b><br>FixFlow — AI-Powered Bug Reporting and Resolution Platform
<p><b>GitHub Repository Link</b><br><a href="${repo}">${repo}</a></p>
<b>Live Project URL / Runnable Release Link</b><br><a href="https://fixflow-ms1206.vercel.app">https://fixflow-ms1206.vercel.app</a>
</aside>
<h2>Stop chasing bugs. Start fixing them.</h2>
<p>“Checkout failed” leaves a developer guessing. FixFlow lets a shopper review a sanitized record of the failed request and send it with a short description. The team receives a private ticket with the checkout route, HTTP status and optional masked layout.</p>
<p>Developers can link similar issues, review suggested investigations, discuss a fix and track resolution. Captured facts stay separate from possible causes. The public demo uses mock AI. The optional OpenAI provider was tested with doubles.</p>
<h2>Try the live workflow</h2>
<p>Register with synthetic details, create a project, open Integration, allow DemoMart and choose Browse catalog. Apply FLOW10, place an order and wait for the simulated 503 before reporting it. Return to Issues to triage the report.</p>
<h2>How to audit this pack</h2>
<p>Page 2 maps the eight stages to code and documentation. Page 3 explains the architecture. Pages 4–6 show actual rehearsal screenshots. Page 7 summarizes telemetry. Page 8 links to the demo video and captions. The appendix covers the conversation through the final packaging request.</p>
<p><a href="${repo}">GitHub repository</a> · <a href="${repo}/actions/runs/49741192800">Passing workflow for f1f1a06</a> · <a href="${repo}/blob/main/fixflow/docs/CODEX_JOURNAL.md">Journal</a></p>
<small>The live application is public. Render may need time to wake. The accompanying ZIP includes the response and tool ledgers. Prepared for review, with no claim of submission.</small>`,
);
html += page(
  "01 &nbsp; DELIVERY RECORD",
  "Eight stages of development",
  stages
    .map(
      ([s, t, d, c, f], i) =>
        `<article><b>0${i + 1} &nbsp; ${s}</b> &nbsp; ${t}<p>${d}</p><a href="${repo}/commit/${c}">${c}</a> · <a href="${new URL(f, repo + "/blob/main/fixflow/docs/").href}">${f.split("/").pop()}</a></article>`,
    )
    .join(""),
);
html += page(
  "02 &nbsp; SYSTEM DESIGN",
  "Two paths into the same project",
  `<img src="architecture.svg" alt="FixFlow architecture"><h2>Why the boundary matters</h2><p>The widget key is visible in the site’s HTML. It identifies the destination for reports. Only authenticated members can read project data. A deployment link now redirects to the production hostname before registration, preserving the API’s strict origin check.</p><h2>What happens if analysis fails?</h2><p>The report is stored first. A developer can retry analysis without asking the reporter to repeat the failure. Similarity is a suggestion. Linking leaves both records intact.</p>`,
);
for (const [f, title, caption] of [
  [
    "widget",
    "Review before sending",
    "The reporter reviews a simulated checkout failure and the masked layout before sending.",
  ],
  [
    "triaged",
    "Evidence and investigation",
    "A resolved ticket shows technical context, a related report, mock analysis and discussion.",
  ],
  [
    "analysis-store",
    "From a trend back to the ticket",
    "The DemoMart filter groups two synthetic reports around the failed checkout endpoint.",
  ],
])
  html += page(
    "03 &nbsp; REHEARSAL SCREENSHOTS",
    title,
    `<img src="${f}.png" alt="${caption}"><p>${caption}</p><small>Compiled release rehearsal · Synthetic data · Original PNG included</small>`,
  );
html += page(
  "04 &nbsp; TELEMETRY",
  "15 completed turns",
  `<p>Recorded model <b>${turns[0][5]}</b> · Effort <b>${turns[0][6]}</b> · UTC · 15–16 December 2026</p><table><tr><th>#</th><th>Task</th><th>Min</th><th>Records</th><th>Input</th><th>Output</th></tr>${turns.map((t) => `<tr><td>${t[0]}</td><td>${t[1]}</td><td>${(+t[4] / 60).toFixed(1)}</td><td>${t[7]}</td><td>${fmt(t[9])}</td><td>${fmt(t[11])}</td></tr>`).join("")}</table>
<aside><b>${fmt(sum(records, 8))} recorded tokens across ${records.length} response records</b><br>${fmt(sum(records, 4))} input, including ${fmt(sum(records, 5))} cached · ${fmt(sum(records, 6))} output, including ${fmt(sum(records, 7))} reasoning tokens.</aside>
<p>Input includes repeated context. Cached and reasoning counts are subsets. These totals do not measure unique text, cost or human effort. Minutes span each task start to completion, including waits.</p>
<p>Codex capabilities included code editing, terminal execution, browser control, testing, debugging, documentation and deployment. The ${tools.length} recorded calls are wrappers, each of which can include multiple operations. See tools.csv, turns.csv and responses.csv for the event ledger.</p>
<small>Scope: one project conversation, 15 completed requests, 15 replies, 95 progress updates and the next request. The ongoing packaging turn is excluded from usage. Internal sessions, raw tool I/O, system context and private reasoning are excluded. Local paths and provider dashboard URLs are masked.</small>`,
);
html += page(
  "05 &nbsp; RECORDED DEMONSTRATION",
  "From checkout failure to resolution",
  `<img src="demo-preview.jpg" alt="DemoMart's report preview at 59 seconds">
  <p><a href="${repo}/raw/refs/heads/main/fixflow/docs/submission/FixFlow-Demo.mp4">Download the video</a> · <a href="${repo}/blob/main/fixflow/docs/submission/FixFlow-Demo.srt">English captions</a> · <a href="${repo}/blob/main/fixflow/docs/submission/demo-script.md">Script</a></p>
  <aside>03:00 · 1920 × 1080 · 25 fps · 36 captions · AI-generated narration<br>Recorded on the public FixFlow and DemoMart sites with synthetic data. Download the MP4 for offline playback.</aside>
  <p><b>0:00–1:15</b> A shopper applies FLOW10, encounters a simulated 503 and reviews the report before consenting. The gift note stays out of the report.</p>
  <p><b>1:15–2:05</b> A developer links matching reports and reviews mock analysis. The video distinguishes the observed status from a possible cause.</p>
  <p><b>2:05–3:00</b> A comment and resolution persist through a reload. Analytics connects both reports to the same endpoint. The final scene shows the integration snippet.</p>
  <small>Edited from multiple live takes. Network waits were shortened. The MP4 is linked separately from the evidence archive.</small>`,
);
html += page(
  "APPENDIX &nbsp; / &nbsp; VISIBLE CONVERSATION",
  "Project transcript",
  "<p>Historical messages reflect what was known at each timestamp. The later deployment and routing entries supersede earlier status reports.</p>",
);
for (const block of chat) {
  let [h, ...lines] = block.split("\n");
  html +=
    "<h3>" +
    esc(h) +
    "</h3><pre>" +
    esc(lines.join("\n").trim().replace(/\\$/gm, "")) +
    "</pre>";
}
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "msedge" : undefined,
});
try {
  const p = await browser.newPage();
  await p.route(/^https?:/, (r) => r.abort());
  await p.goto(pathToFileURL(resolve(dir, "brief.html")).href);
  await p.setContent(html + "</body></html>");
  assert(
    await p.evaluate(() =>
      [...document.images].every((i) => i.naturalWidth > 0),
    ),
  );
  const pdf = await p.pdf({
    path: resolve(dir, "FixFlow-Codex-Evidence.pdf"),
    printBackground: true,
    preferCSSPageSize: true,
    tagged: true,
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate:
      '<div style="font:10px Arial;margin:auto;color:#475569">FIXFLOW &nbsp; • &nbsp; CODEX EVIDENCE &nbsp; / &nbsp; <span class="pageNumber"></span></div>',
  });
  console.log(
    pdf.toString("latin1").match(/\/Type\s*\/Page\b/g).length,
    "pages",
    pdf.length,
    "bytes",
  );
} finally {
  await browser.close();
}
