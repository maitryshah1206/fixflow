# Release preparation

No resources were provisioned or published. Obtain explicit authorization before creating resources or deploying. Keep the demo local until the privacy and access checks are complete.

1. **Database.** Choose a separate Neon staging database. Set DATABASE_URL only on the server and migration job. Verify backups and restore access before applying reviewed SQL with npm run db:migrate. Never run sample seeding on production.
2. **API.** Use the fixflow directory on Render with Node 24. Install using npm ci, generate Prisma, build with npm run build -w api and start with npm start -w api. Set NODE_ENV=production and use the platform PORT. Check /health and add readiness checks when private services exist. Configure cookie, CORS and CSRF policies for the actual domains before enabling sign-in.
3. **Web.** Configure Vercel to build the web workspace with npm run build -w web from fixflow and serve apps/web/dist. Apply the SPA fallback in apps/web/vercel.json relative to the chosen Vercel project root. Refresh /app/issues directly to verify it. Configure a public API URL only after the HTTP adapter exists.
4. **Widget and AI.** Keep delivery disabled until consent, allowlist and rate controls pass. Provider keys belong only in backend environment settings. Verify a mock fallback without sending a real request.
5. **Verification.** Require successful CI, review a staging report end to end and inspect logs for private data. If release checks fail, restore the previous compatible app build, pause writes if necessary and use a reviewed database recovery procedure.

The parent repository workflow uses fixflow as working directory. The copy within fixflow supports a future standalone repository. CI is configured for push and pull request checks only. No automatic deployment is enabled.
