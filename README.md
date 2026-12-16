# FixFlow · AI-assisted bug reporting and resolution

**Stop chasing bugs. Start fixing them.**

A shopper reports “Checkout failed.” FixFlow captures the failed route and HTTP status with consent, saves a private ticket and helps developers investigate related reports. A developer can review suggestions, link issues, discuss a fix and verify the resolution in analytics.

[Open FixFlow](https://fixflow-ms1206.vercel.app) · [Two-page brief](fixflow/docs/submission/FixFlow.pdf) · [Codex evidence PDF](fixflow/docs/submission/FixFlow-Codex-Evidence.pdf) · [Setup and development](fixflow/README.md)

## Run the judge demo

1. Register with synthetic details and create a project. Go to Integration, allow DemoMart and choose Browse catalog. Launching from Integration connects the shop to your project.
2. Add Studio 01 headphones, use FLOW10 and place the order. Wait for the simulated 503. Open Report a bug, review the evidence, consent and send.
3. Repeat to test matching. Return to Issues, link the reports, analyze, comment and resolve one. Filter Analytics by DemoMart.

The hosted demo uses labeled mock analysis. Render may take time to wake. Use synthetic data only.

![Architecture of the public widget and private project paths](fixflow/docs/submission/architecture.svg)

## Submission materials

[Download the Codex evidence ZIP](fixflow/docs/FixFlow-Evidence-Pack.zip) for the PDF, journal, screenshots, diagram, script and CSV ledgers.

- [Project description and judge Q&A](fixflow/docs/SUBMISSION.md) · [Three-minute narration and shot list](fixflow/docs/submission/demo-script.md)
- [Widget](fixflow/docs/submission/widget.png) · [Resolved ticket](fixflow/docs/submission/triaged.png) · [Analytics](fixflow/docs/submission/analysis-store.png)
- [Lifecycle journal](fixflow/docs/CODEX_JOURNAL.md) · [Evidence and data guide](fixflow/docs/submission/README.md) · [Passing release workflow](https://github.com/maitryshah1206/fixflow/actions/runs/49741192800)
