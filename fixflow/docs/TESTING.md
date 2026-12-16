# Verification

Use Node 24, npm ci and npm run db:generate. On Windows, use installed Edge for Chromium and run `npx.cmd playwright install firefox webkit` after npm ci. On Linux install all three engines. Standard checks from fixflow are

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run test:e2e
npm.cmd run build
```

The default test commands skip PostgreSQL-only scenarios. To include them on Windows with PostgreSQL 18 and Edge installed, run

```powershell
.\\scripts\\test-postgres.ps1
```

Run directly without piping the entire PowerShell script through Tee-Object. The child database process can keep a redirected output pipe open. The script initializes a temporary cluster on 127.0.0.1 port 55468, overrides DATABASE_URL for the test process, applies the migration, runs the seed twice, enables FIXFLOW_DB_TESTS=1, runs Vitest and Playwright, stops the server and removes its temporary data. Pass -Bin to select another PostgreSQL bin directory. The browser suite starts dedicated servers on 4091, 5191 and 5192. The regular development ports remain independent.

For Linux CI, use a disposable PostgreSQL database, set DATABASE_URL and FIXFLOW_DB_TESTS=1, migrate, seed and install the browsers using `npx playwright install --with-deps chromium firefox webkit`. The workflows use a PostgreSQL service. Do not enable this flag against a shared or production database. Tests create synthetic records.

## Phase 2 results on Windows

- Vitest passed 13 tests. Five cover the demo and shared validation. Two cover liveness and signed-out project access. Six PostgreSQL scenarios cover signup, hashing, bad credentials, origin rejection, owner restrictions, key rotation, membership removal, issue writes, assignment, comments, expiry, production cookie attributes and logout.
- Playwright passed four Edge flows. Three exercise sample views and mobile navigation. The fourth uses two separate browser contexts to register, persist sessions, create a project, add a member, assign and edit a ticket, resolve it, discuss it, sign in again, delete records and verify revocation.
- Prisma generation and validation, repeat seed, lint, strict type checking and all builds passed locally. Hosted CI has not run.

## Phase 3 results on Windows

All 21 Vitest tests and five Playwright Edge scenarios passed on an isolated PostgreSQL 18 run. Tests in apps/widget/src/privacy.test.ts verify safe path, device and error classification, sensitive input rejection and buffer bounds. apps/api/src/reports.test.ts covers strict payloads, preflight, exact origin matching, consent, rate and size limits, redacted persistence, private read protection and revocation.

The additional e2e/widget.spec.ts flow registered a test account, linked DemoMart, triggered HTTP 503 and checked the private ticket. It checked that no submission occurred before consent, no cookies or referrer accompanied the report and no synthetic gift note, query value or raw error detail appeared in the payload. It exercised masked layout removal, XHR capture, mobile delivery failure and host usability after cancellation. Browser screenshots are local ignored test artifacts.

## Phase 4 verification

The full local suite passed 29 Vitest tests and six Edge flows on a fresh PostgreSQL 18 cluster with both migrations. New coverage includes input filtering, strict schema generation, invalid and refused provider output, transient retries, missing credentials, usage limits, signature normalization, ranked candidates, cross-project denial, reversible links, stale analysis and retention of earlier results after failure.

The e2e/analysis.spec.ts scenario simulates an initial failure, retries a local analysis, reloads persisted suggestions and links and unlinks two similar tickets. Playwright explicitly sets mock mode on its API server. Provider tests use synthetic responses and never require an OpenAI key. A real provider request and hosted CI were not run.

## Phase 5 verification

On Windows with the disposable PostgreSQL script, both migrations and two seeds succeeded. All 32 Vitest tests and 7 Playwright scenarios passed. Database test files run sequentially against the shared schema. Rate limits remain active. The reset suite exercises a changed revision, missing confirmation, permission checks, source isolation, project boundaries and a fresh empty reset.

The linked checkout test verifies consent, stored 503 evidence, analytics drill-down and owner deletion. The standalone mobile purchase checks image, cart and coupon failures, retry, discount arithmetic, persistence, successful payment simulation and shop reset. See [manual steps](DEMOMART.md).

## Phase 6 results on Windows

The final isolated run passed 33 Vitest tests and 17 Playwright scenarios. Edge passed nine, Firefox four and WebKit four. See [accessibility scope](ACCESSIBILITY.md) for engine differences and the viewport matrix. Axe reported no violations for the configured rules on eight routes and the linked checkout reporter. This covers selected states only.

The regression suite checks both directions of keyboard traversal, Escape and focus return, daily counts, theme synchronization, private action exclusion, same-origin request filtering and evidence captured immediately after closing the widget. Both migrations, repeated seeding, Prisma generation and validation, lint, type checking and all workspace builds passed locally.

## Phase 7 release rehearsal

The isolated script now runs the compiled server and generated static sites. npm run release:local emits loopback settings. Playwright starts scripts/serve-site.mjs for each site to exercise the generated proxy destinations, SPA refresh and public headers. This approximates provider routing. The development servers remain independent. The non-database command still runs the sample tests through Vite.

The Windows rehearsal passed 35 Vitest checks and 17 browser scenarios. The linked checkout flow uses production Secure HttpOnly cookies, a cart and coupon, consent, a masked layout, delivery failure and recovery, two matching reports, reversible linking, mock analysis, discussion, a persisted resolution, analytics drill-down and owner cleanup. The final walkthrough and synthetic images are in [submission materials](SUBMISSION.md). Run npm run submission:pdf with Edge on Windows or Chromium on Linux to regenerate the two-page brief from the curated screenshots.

The packaging check rejected HTTP and overlapping origins. The HTTPS example build passed with reserved .invalid domains. It checks compiled scripts for the intended origins, local endpoint defaults, database URI markers and secret variable names. This is a limited check. Inspect every release artifact before publishing.

## Future coverage

Test production proxy behavior, concurrent edits, an authorized live provider smoke test, assistive technology and additional browsers.

## Hosted rehearsal

On 16 December 2026 a temporary Edge Playwright adaptation of e2e/widget.spec.ts passed against both public origins in 22.9 seconds. Run hosted checks manually with isolated synthetic records. Never target hosted data with the disposable database suite.

1. Register a fresh synthetic owner. Create a private project, allow the DemoMart origin in Integration and use Browse catalog. Check Secure, HttpOnly and SameSite=Lax on the session without copying its value.
2. Add Studio 01 headphones, apply FLOW10 and open checkout. Reload, enter a synthetic gift note and place the order. Wait for the network response before opening the widget. Confirm POST /api/checkout · 503 in the preview.
3. Check consent gating, remove and re-add a masked screenshot, renew consent and submit. Check the report excludes the note, query, cookies and referrer. Inspect the stored ticket and masked layout.
4. Retry checkout at mobile width. Wait for the new 503 and confirm it in the preview before sending a second report. Reload the original ticket, verify Matching error signature, link the issues, run mock analysis, post a comment and resolve. Reload to verify persistence.
5. Filter Analytics to DemoMart. Open the group with two checkout failures and drill into the ticket. In Integration review only these two synthetic records, reset them and verify an empty issue list.
