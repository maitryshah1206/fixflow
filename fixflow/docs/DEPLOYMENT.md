# Release runbook

Local rehearsal completed. All remote actions below require approval. No hosted project, database, repository or release was created by this work. Keep one reviewed commit for all components.

## Topology

Two independent Vercel static projects serve FixFlow and DemoMart. The web site uses a same-origin /api proxy to Render. Express checks the browser Origin and sets a host-only Secure HttpOnly session cookie. The demo site proxies only the four simulation paths, keeping failed requests on the shop origin for widget capture. The widget script and public reports use Render directly. Neon stores the private records.

## Local qualification

From fixflow use Node 24, npm ci, npm run db:generate and the [verification guide](TESTING.md). On Windows run the disposable PostgreSQL script directly. It builds the API, widget and both sites, runs the compiled server with production cookie settings and uses a loopback proxy for the generated rewrites. It never deploys. npm run release:local only builds these assets. The directories under release are generated and can be overwritten.

## After approval

1. Reserve distinct stable HTTPS origins for app, shop and API. Use exact origins without paths, credentials or trailing slashes. Keep deployments manual. Review visibility, quotas and billing before enabling any service. Use only synthetic staging data.
2. Create an isolated Neon branch with a restore point. In [Neon connection settings](https://neon.com/docs/connect/connect-from-any-app) obtain a direct URL for the migration process and a pooled URL for the API. Keep required TLS parameters. Scope both credentials to server-side secrets. Set DATABASE_URL to the direct connection in a temporary migration shell, verify the selected branch and review both SQL migrations. Run npm ci, npm run db:generate, npm run db:migrate and npx prisma migrate status. The migration role must be allowed to create pg_trgm. Verify with SELECT similarity('shop','shop') and check the migrations table. Never seed staging or production automatically. Close the migration shell.
3. Review [Render Blueprint settings](https://render.com/docs/blueprint-spec) and use fixflow/render.yaml from the parent repository. For a standalone fixflow repository omit rootDir. Keep automatic deployments off. Applying the Blueprint can initiate a first deployment. Supply pooled DATABASE_URL, WEB_ORIGIN and DEMOMART_ORIGIN using the dashboard. Use platform PORT and leave BIND_HOST unset. AI_MODE stays mock. npm run build:server regenerates Prisma and builds both the widget and API. Keep Node 24 and the workspace with packages/shared available at runtime. Verify /health, /ready and /widget.js. If another host uses a different Node patch, verify availability and compatibility before changing the pin.
4. The Blueprint assumes one trusted proxy hop. Verify actual forwarded client IPs for the direct widget path and the Vercel proxy before public access. A shared upstream address can group unrelated users under one limit. Do not blindly raise TRUST_PROXY_HOPS. Limits are per process. Use one instance for rehearsal and review proxy-specific controls before scaling.
5. Build the two Vercel bundles with the following commands from fixflow. Replace the reserved examples with the approved origins. Vite values are public. This step needs no OpenAI key or database connection.

```powershell
$env:API_ORIGIN = 'https://api.example.invalid'
$env:WEB_ORIGIN = 'https://app.example.invalid'
$env:DEMOMART_ORIGIN = 'https://shop.example.invalid'
npm.cmd run release:sites
```

6. Inspect release/hosted/web and release/hosted/demo. Each contains dist and a generated vercel.json with [external rewrites](https://vercel.com/docs/rewrites), headers and a final SPA fallback. Use each complete directory as a separate Vercel project root, with framework Other, build skipped and output dist. Do not deploy dist alone. Deploy only to approved staging projects using the reviewed artifact. Ensure protected previews do not intercept widget or API requests. A changed domain requires rebuilding both sites and updating the API and project origin allowlist.
7. From the intended web domain verify /api/ready returns JSON, direct navigation to /app/issues works and registration persists after a /workspace refresh. Check Origin, Set-Cookie, cookie forwarding and no-store in browser tools without copying session values. Test logout and an unrelated account. Check the demo domain's checkout simulation and consent flow using the [judge walkthrough](SUBMISSION.md). Confirm unrelated origins cannot submit. Confirm no private fixture or credential appears in public bundles, logs or screenshots.

## CI and controlled delivery

The parent .github/workflows/ci.yml is active when this nested repository is hosted. Its counterpart inside fixflow supports standalone use. Pushes and pull requests run clean install, migrations, repeat seed, checks, builds and Playwright against a disposable PostgreSQL service. No deploy token is configured. After approval, a [manual workflow run](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) uses repository variables API_ORIGIN, WEB_ORIGIN and DEMOMART_ORIGIN to package a seven-day site artifact named with the commit SHA. Download and inspect it before any separate deployment. Keep Vercel Git auto-deploy disabled. Render must use the same reviewed commit. Hosted CI and provider routing still need verification.

## Stop and rollback

If any smoke check fails, stop promotion and pause writes where necessary. Retain the previous two site artifacts, API commit, schema version and restore point. Restore compatible frontends and the previous API deployment. For incompatible schema changes restore to a separate Neon branch, check data consistency and reconcile intervening writes before switching connections. Never reset the production schema. Recheck readiness, login, issue permissions and reporting before reopening traffic. Keep live AI disabled until explicitly authorized.
