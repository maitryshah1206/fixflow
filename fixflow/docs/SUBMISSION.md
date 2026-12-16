# FixFlow

[Download the final demo video](https://github.com/maitryshah1206/fixflow/raw/refs/heads/main/fixflow/docs/submission/FixFlow-Demo.mp4) · [English captions](submission/FixFlow-Demo.srt) · [Evidence archive](https://github.com/maitryshah1206/fixflow/blob/main/fixflow/docs/FixFlow-Evidence-Pack.zip)

| Submission field                         | Details                                                                                |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| Project Title                            | FixFlow — AI-Powered Bug Reporting and Resolution Platform                             |
| GitHub Repository Link                   | [https://github.com/maitryshah1206/fixflow](https://github.com/maitryshah1206/fixflow) |
| Live Project URL / Runnable Release Link | [https://fixflow-ms1206.vercel.app](https://fixflow-ms1206.vercel.app)                 |

[GitHub repository](https://github.com/maitryshah1206/fixflow) · [Codex evidence pack](submission/FixFlow-Codex-Evidence.pdf) · [Architecture diagram](submission/architecture.svg) · [Timed video script](submission/demo-script.md)

[FixFlow](https://fixflow-ms1206.vercel.app) · [DemoMart](https://demomart-ms1206.vercel.app) · [API readiness](https://fixflow-api-ms1206.onrender.com/ready)

The hosted demo uses mock AI. Launch the store from Integration to route reports to your project.

**Stop chasing bugs. Start fixing them.**

[Two-page project brief](submission/FixFlow.pdf) · [Widget](submission/widget.png) · [Resolved ticket](submission/triaged.png) · [Analytics](submission/analysis-store.png)

## Short description

FixFlow turns “Checkout failed” into a developer ticket. A website widget lets the reporter review a redacted technical snapshot and choose what to send. Developers can inspect evidence, request structured analysis, link possible duplicates and track resolution.

## Project summary

A shopper knows that checkout failed. They may have no idea which request returned an error. Asking them to collect console logs can delay investigation and expose private data.

FixFlow adds one script to the site. The Shadow DOM widget keeps a bounded in-memory history of permitted interactions, error categories and failed same-origin requests. It masks unknown path segments, excludes query strings and offers an optional layout made of shapes. The reporter previews the evidence and consents before sending it.

The backend checks the project's allowed origins, limits requests and validates the payload. A public key can submit a report but cannot read project data. Members can ask for analysis, review suggested reproduction steps and test cases, and link related reports. PostgreSQL combines trigram similarity with normalized signatures. Developers retain control over links and ticket status.

The live integration uses OpenAI structured output and Zod. The recorded rehearsal uses a clearly labeled local mock. Possible causes remain hypotheses. The report survives an analysis failure.

## Technology and development

React, TypeScript, Vite, Tailwind, TanStack Query and Recharts power the workspace. The embedded widget uses vanilla TypeScript. Express, Prisma and PostgreSQL handle sessions, access control and project data. DemoMart supplies reproducible checkout, cart, coupon and image failures. The project includes a local release rehearsal, CI workflows, and deployment configuration for Vercel, Render and Neon.

## Three-minute presentation script

Use a dedicated private test project with the demo origin allowed. Confirm Mock AI in advance. Keep a second tab on Integration. Use only synthetic data. These times are presentation targets.

| Time      | What to show                                                                                          | What to say                                                                                                                                                                          |
| --------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0:00–0:20 | DemoMart catalog                                                                                      | “Imagine a shopper tells you checkout failed. You have one sentence and no reproduction steps. What would you ask them next?”                                                        |
| 0:20–0:45 | Studio 01 headphones → View cart → FLOW10 → Checkout → Place order                                    | “The store deliberately returns a 503. The shopper sees the failure without opening developer tools.”                                                                                |
| 0:45–1:10 | Report a bug → type “Checkout failed for me” → preview → consent → send                               | “The reporter sees exactly which details will travel with the ticket. The optional screenshot represents layout with shapes. The gift note stays on the page.”                       |
| 1:10–1:35 | Repeat Place order and submit “Checkout failed on retry”. Return to Issues and open the first ticket. | “Both attempts hit the same failed request. Their error signatures match. I can link the tickets while keeping both reports.”                                                        |
| 1:35–2:05 | Link issue → Analyze issue → Suggested tests                                                          | “POST /api/checkout returned 503. That is evidence. An upstream timeout is a hypothesis. This run uses the labeled mock. The live integration validates the same structured fields.” |
| 2:05–2:35 | Add a comment and mark one ticket resolved. Filter Analytics by DemoMart and expand the 503.          | “Here are two reports, one resolution and the request behind both. I can return to either ticket from this view.”                                                                    |
| 2:35–3:00 | Integration and owner review                                                                          | “One script connects the site. The key identifies a project. Private access still requires a session and membership. We can review and remove these rehearsal reports separately.”   |

After the talk, review eligible reports before deleting any. Reset shop clears only the tab's shopping state. The rehearsal script also checks declined consent, masked layout removal, interrupted delivery, reload persistence, origin validation and the owner reset. Rehearse with the [DemoMart guide](DEMOMART.md).

## Questions from judges

**What happens if AI fails?** The original ticket already exists. Retry on demand. A saved analysis is preserved if a later attempt fails.

**What does privacy cost?** Third-party requests, including APIs on separate origins, are excluded. Masking can lose useful details. Free-text filters are imperfect, so users still need to review what they send.

**What if the network fails during judging?** Use the running localhost environment with PostgreSQL and mock analysis. If the database is unavailable, open /app for synthetic data and show the PDF for the captured flow. Identify which parts are recorded.

**What did Codex contribute?** See the [journal](CODEX_JOURNAL.md) for work on requirements, planning, implementation, testing, review, documentation, release preparation and automation.

**What remains?** Production privacy and retention policies, manual assistive technology testing and an authorized live provider check. No adoption or performance figures are claimed.

## Submission handoff

Use the short description and project summary for form fields. Attach the PDF and approved synthetic screenshots if permitted. Verify the event's actual format, character limits, team details, repository access, live URL and any video requirements before submission. Use the repository landing page for the video and supporting files. No hackathon submission has been made.
