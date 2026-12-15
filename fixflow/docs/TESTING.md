# Local verification

Run from fixflow after npm ci and npm run db:generate.

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run test:e2e
npm.cmd run build
```

Playwright uses installed Microsoft Edge on Windows. Elsewhere install Chromium with `npx playwright install chromium`. The suite starts Vite if necessary or reuses port 5173 outside CI. Local loopback must be available to Supertest and Playwright. Browser profiles are isolated. Screenshots are written to ignored test-results. No test requires paid AI access.

| Check                         | Phase 1 evidence                                                                                                                                                                                           |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vitest, React Testing Library | Five tests for combined filters, metric totals, malformed output, empty descriptions and changing preview examples                                                                                         |
| Supertest                     | Two tests for liveness and the absent project endpoint                                                                                                                                                     |
| Playwright                    | Three flows for issue creation, comment, resolution, persistence, search and analytics, mobile navigation and dark theme, registration validation, project switch, snippet, reset, pagination and severity |
| PostgreSQL 18                 | Fresh isolated cluster, migration deploy and two seed runs. SQL returned 26 bugs, 2 projects and 26 analyses. Cluster stopped after verification.                                                          |
| Manual visual review          | Headless Edge screenshots at 1280 × 720 and 390 × 844. Chart legend and initial animation corrected.                                                                                                       |

## Next coverage

- Test registration hashing, login failure messages, session expiry, logout, owner restrictions and cross-project denial with two independent users.
- Exercise project and bug CRUD, concurrency, relation scoping and comment persistence on disposable PostgreSQL.
- Verify widget consent, origin allowlist, size limits, rate limits, redaction fixtures and a failing host request.
- Test schema failures, quotas, AI retries, duplicate ordering and project boundaries with provider doubles.
- Run DemoMart checkout through to persisted ticket. Include keyboard, screen reader, tablet, Firefox and WebKit review.
