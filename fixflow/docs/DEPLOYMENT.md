# Release preparation

No hosted resources were provisioned or published. Obtain explicit authorization before creating resources or deploying. Keep the demo local until the privacy and access checks are complete.

1. **Database.** Choose a separate Neon staging database. Set DATABASE_URL only on the server and migration job. Verify backups and restore access before applying reviewed SQL with npm run db:migrate. Never run sample seeding on production.
2. **API.** Use the fixflow directory on Render with Node 24. Install using npm ci, generate Prisma, build with npm run build -w api and start with npm start -w api. Set NODE_ENV=production and use the platform PORT. Check /health and add readiness checks when private services exist. Set WEB_ORIGIN to the exact HTTPS frontend origin without a trailing slash. Verify trusted proxy configuration for IP rate limiting before release.
3. **Web.** Configure Vercel to build the web workspace with npm run build -w web from fixflow and serve apps/web/dist. Apply the SPA fallback in apps/web/vercel.json relative to the chosen Vercel project root. Refresh /app/issues directly to verify it. Add an HTTPS /api/* reverse proxy to the corresponding Render path before the SPA fallback. The checked-in rewrite handles the SPA only. Preserve Origin, cookies and Set-Cookie and disable caching of authenticated responses. Verify /workspace refresh and sign-in on the final domain.
4. **Widget and AI.** Keep delivery disabled until consent, allowlist and rate controls pass. Provider keys belong only in backend environment settings. Verify a mock fallback without sending a real request.
5. **Verification.** Require successful CI, review a staging report end to end and inspect logs for private data. If release checks fail, restore the previous compatible app build, pause writes if necessary and use a reviewed database recovery procedure.

The parent repository workflow uses fixflow as working directory. The copy within fixflow supports a future standalone repository. CI is configured for push and pull request checks only. No automatic deployment is enabled.
