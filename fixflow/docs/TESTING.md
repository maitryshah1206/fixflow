# Verification

Use Node 24, npm ci and npm run db:generate. Standard checks from fixflow are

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

The script initializes a temporary cluster on 127.0.0.1 port 55468, overrides DATABASE_URL for the test process, applies the migration, runs the seed twice, enables FIXFLOW_DB_TESTS=1, runs Vitest and Playwright, stops the server and removes its temporary data. Pass -Bin to select another PostgreSQL bin directory. The browser suite starts dedicated servers on 4091 and 5191. The regular development ports remain independent.

For Linux CI, use a disposable PostgreSQL database, set DATABASE_URL and FIXFLOW_DB_TESTS=1, migrate, seed and install Chromium using npx playwright install --with-deps chromium. The workflows use a PostgreSQL service. Do not enable this flag against a shared or production database. Tests create synthetic records.

## Phase 2 results on Windows

- Vitest passed 13 tests. Five cover the demo and shared validation. Two cover liveness and signed-out project access. Six PostgreSQL scenarios cover signup, hashing, bad credentials, origin rejection, owner restrictions, key rotation, membership removal, issue writes, assignment, comments, expiry, production cookie attributes and logout.
- Playwright passed four Edge flows. Three exercise sample views and mobile navigation. The fourth uses two separate browser contexts to register, persist sessions, create a project, add a member, assign and edit a ticket, resolve it, discuss it, sign in again, delete records and verify revocation.
- Prisma generation and validation, repeat seed, lint, strict type checking and all builds passed locally. Hosted CI has not run.

## Future coverage

Test widget consent, rate limits, origin checks, request metadata redaction, AI retries, duplicate ordering, concurrent edits, assistive technology and the complete DemoMart reporting path.
