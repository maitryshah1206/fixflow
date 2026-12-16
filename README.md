# FixFlow — AI-Powered Bug Reporting and Resolution Platform

**Stop chasing bugs. Start fixing them.**

A shopper reports “Checkout failed.” FixFlow captures the failed route and HTTP status with consent, saves a private ticket and helps developers investigate related reports. A developer can review suggestions, link issues, discuss a fix and verify the resolution in analytics.

[Open FixFlow](https://fixflow-ms1206.vercel.app) · [Two-page brief](fixflow/docs/submission/FixFlow.pdf) · [Codex evidence PDF](fixflow/docs/submission/FixFlow-Codex-Evidence.pdf) · [Setup and development](fixflow/README.md)

## Three-minute demo

[![Watch the FixFlow demo showing the checkout report preview](fixflow/docs/submission/demo-preview.jpg)](https://github.com/maitryshah1206/fixflow/raw/refs/heads/main/fixflow/docs/submission/FixFlow-Demo.mp4)

[Download the 1080p video](https://github.com/maitryshah1206/fixflow/raw/refs/heads/main/fixflow/docs/submission/FixFlow-Demo.mp4) · [English captions](fixflow/docs/submission/FixFlow-Demo.srt) · [Recording script](fixflow/docs/submission/demo-script.md)

The video uses the live sites, synthetic reports and AI narration. English captions are visible throughout. The separate SRT is optional. Download the MP4 if GitHub does not show an inline player.

| Time | What to watch                                               |
| ---- | ----------------------------------------------------------- |
| 0:00 | Shop in DemoMart and trigger the simulated checkout failure |
| 0:45 | Review the masked layout and consent before sending         |
| 1:15 | Compare two reports and link matching failures              |
| 1:40 | Separate captured evidence from mock AI suggestions         |
| 2:05 | Resolve a ticket, reload and inspect analytics              |
| 2:35 | See the integration snippet and public site address         |

## Run the judge demo

**For a quick preview**, [open the sample dashboard](https://fixflow-ms1206.vercel.app/app). It uses local sample data and needs no account.

**For the end-to-end demo**, [check API readiness](https://fixflow-ms1206.vercel.app/api/ready) first. The free Render service can return a temporary 503 after inactivity. If you see a startup screen, wait a minute and refresh until you see `{"status":"ready"}`. The checkout 503 in step 2 is intentional.

1. [Register](https://fixflow-ms1206.vercel.app/register) with synthetic details and create a project. Go to Integration, allow DemoMart and choose Browse catalog. Launching from Integration connects the shop to your project.
2. Add Studio 01 headphones, use FLOW10 and place the order. Wait for the simulated 503. Open Report a bug, review the evidence, consent and send.
3. Repeat to test matching. Return to Issues, link the reports, analyze, comment and resolve one. Filter Analytics by DemoMart.

The hosted demo uses labeled mock analysis. Use synthetic data only.

![Architecture of the public widget and private project paths](fixflow/docs/submission/architecture.svg)

## Submission materials

[Download the Codex evidence ZIP](https://github.com/maitryshah1206/fixflow/raw/refs/heads/main/fixflow/docs/FixFlow-Evidence-Pack.zip) for the PDF, journal, screenshots, diagram, captions, video link, script and CSV ledgers. The MP4 is a separate download.

- [Project description and judge Q&A](fixflow/docs/SUBMISSION.md) · [Three-minute narration and shot list](fixflow/docs/submission/demo-script.md)
- [Widget](fixflow/docs/submission/widget.png) · [Resolved ticket](fixflow/docs/submission/triaged.png) · [Analytics](fixflow/docs/submission/analysis-store.png)
- [Lifecycle journal](fixflow/docs/CODEX_JOURNAL.md) · [Evidence and data guide](fixflow/docs/submission/README.md) · [Passing release workflow](https://github.com/maitryshah1206/fixflow/actions/runs/49741192800)
