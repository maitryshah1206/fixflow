# FixFlow · Evidence guide

Start with **FixFlow-Codex-Evidence.pdf**. Its first seven pages cover the project, eight stages, architecture, three screenshots and telemetry. The remaining pages contain the visible conversation in chronological order. FixFlow.pdf is the shorter two-page pitch.

## Scope and provenance

One main FixFlow thread, 15–16 December 2026. The snapshot ends at the request to prepare these materials. Usage covers the preceding 13 completed turns. The export excludes the in-progress packaging response, system and developer instructions, environment metadata, internal sessions, raw tool arguments and results, and private reasoning. This is a project-prepared export from local Codex records. It is not an official billing statement or an independently signed certificate.

- **conversation.md** contains 14 user messages, 85 visible progress updates and 13 final answers. Local paths and provider dashboard addresses are masked. Historical status reports may have been superseded.
- **turns.csv** contains topics, start and end timestamps, elapsed seconds, recorded model and effort, call counts and token totals. Times are UTC. Elapsed time includes waiting.
- **responses.csv** lists 681 individual model usage records. Multiple records can contribute to one reply. Cached input is included in input. Reasoning output counts are included in output. Total equals input plus output.
- **tools.csv** lists 666 recorded calls. The names exec, wait and js refer to execution wrappers, waits and JavaScript browser interactions. Each entry can cover several underlying operations. The journal describes what was done.
- **architecture.svg**, **demo-script.md** and the three original PNGs accompany the presentation. The screenshots came from the compiled rehearsal with synthetic records. The live workflow was checked separately.

## Verification

From the fixflow workspace after npm ci, run `node scripts/evidence.mjs` to reconcile the included CSVs and print the PDF. Use Edge on Windows or install Playwright Chromium elsewhere. Run `npm run submission:pdf` for the short brief. Both render locally. The renderer reads only the reviewed snapshot and presentation assets.

GitHub links require access to the private repository. Share the production URL for public evaluation. Review the conversation before distributing it. No video recording or submission is included.
