# Codex journal

## 15 December 2026 · Understand and plan

Inspected an empty parent Git workspace. Found Node 24, npm 11 and Git. PostgreSQL was missing from PATH. Mapped the checkout example to a consent-first reporting flow and split the work into seven implementation phases across 28 days. The initial target is a runnable local preview. See PROBLEM_STATEMENT.md, REQUIREMENTS.md, USER_STORIES.md and ROADMAP.md. User research and measured outcomes are pending.

## Build · Foundation and interface

Created package.json, package-lock.json, apps/web, apps/api, apps/widget, apps/demo and packages/shared. Initial sandbox DNS prevented installation. A network-enabled npm run installed dependencies. Implemented responsive routes, local validation, a custom SVG, data-driven charts, issue workflow, sample settings and a clearly marked integration example. The Query adapter persists demo changes in browser storage. Lazy loading keeps Recharts out of the initial page bundle. The Express app exposes GET /health. Remaining work starts with real sessions and project-scoped APIs.

## Build and test · Database

Added apps/api/prisma/schema.prisma, migration SQL, seed.ts, prisma.config.ts and apps/api/src/db. Generated and validated the schema. Found local PostgreSQL executables outside PATH. The first PostgreSQL migration succeeded but the native Prisma library could not load in ARM64 Node. Switched to the JavaScript engine and pg adapter. A new temporary PostgreSQL 18 cluster accepted the migration and two seed runs. SQL counts confirmed 26 bugs, 2 projects and 26 analyses. Stopped the test cluster. No persistent user database was configured.

## Test and review · UI and API

Added Vitest, Testing Library and Supertest suites in apps/web/src and apps/api/src plus Playwright flows under e2e. Sandbox loopback restrictions blocked early requests. Reran checks with local socket access and verified the liveness JSON. Fixed a lint finding in server startup, aligned the trend legend with the chart and disabled chart animations after reviewing Edge screenshots. Narrowed a browser assertion that matched the same title in two dashboard sections.

Seven unit/component/API tests and three Edge flows passed. Lint, type checking and all workspace builds passed. Rollup reported dependency comment warnings. See TESTING.md and CODE_REVIEW.md for remaining coverage.

## Document, ship preparation and automate

Wrote README.md, AGENTS.md, .env.example and docs for architecture, data, API scope, progress and deployment. Added the Vercel rewrite and GitHub Actions checks for the parent repository and standalone folder. Local servers started on 5173, 4000 and 5174. No remote CI, deployment or paid service was run. Next implement authentication and authorization before enabling private writes.

## 15 December 2026 · Phase 2 · Understand and plan

Reviewed AGENTS.md, README.md, progress, schema, routes, data adapter and Phase 1 tests. The existing migration supports users, sessions, projects, roles and issue activity. Chose a separate /workspace route and an isolated local PostgreSQL 18 cluster. Retained /app as a database-independent sample workspace. No new SQL migration was needed.

## Build · Accounts, projects and issues

Added scripts/local-db.ps1 and initialized the dedicated loopback cluster on 55467. Created the development database, stored a generated application login in the ignored environment file and applied the migration. No existing databases were modified.

Added services/password.ts, middleware/session.ts and controllers for auth, projects and bugs. Implemented salted scrypt, session digests and expiry, cookie flags, request origin checks, rate limiting and transaction-scoped role checks. Implemented project settings, keys, membership, assignment, resolution transitions, comments and activity. Protected deletion with owner checks.

Connected registration, login and private queries using remote.ts, PrivateWorkspace.tsx, ProjectForms.tsx and PrivateIssue.tsx. Reused charts and issue lists. Sample data stays local. The development proxy keeps browser requests on one origin.

## Test and review

Added private.test.ts, e2e/private.spec.ts and scripts/test-postgres.ps1. The first private browser flow exposed a double navigation after creation. Removed the second redirect. Scoped an ambiguous test to the issues table after waiting for navigation. Changed the edit form to submit differences only. Reviewed a private ticket screenshot and verified the local frontend, signed-out API response and PostgreSQL availability.

Final local checks passed for Prisma generation and validation, migrations, repeated seeding, ESLint, strict TypeScript, 13 Vitest tests, four Edge flows and all production builds. A pg deprecation and Rollup dependency warnings remain. The disposable test cluster was stopped and removed. The local development database remains available.

## Document, ship preparation and automate

Updated README, contributor guidance, API, architecture, database, review, testing, progress and deployment notes. Enabled database tests in both workflow layouts. No hosted CI or deployment was performed. Phase 3 will implement the public widget flow. Email verification, recovery and hosted cookie testing remain release tasks.
