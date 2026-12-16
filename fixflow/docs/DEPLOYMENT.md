# Release runbook

Free-tier deployment of the FixFlow hackathon demo is approved. Paid services, paid overages, paid AI calls and hackathon submission are outside this authorization. Keep the source repository private unless public source sharing is approved. The private [GitHub repository](https://github.com/maitryshah1206/fixflow) is configured as origin. The [Neon Free project](https://console.neon.tech/app/projects/hidden-pond-62100943/branches/br-polished-darkness-bittzso9) has one database and compute in AWS Singapore. Render also runs in Singapore.

## Verified release · 16 December 2026

[FixFlow](https://fixflow-ms1206.vercel.app) · [DemoMart](https://demomart-ms1206.vercel.app) · [API readiness](https://fixflow-api-ms1206.onrender.com/ready)

[GitHub Actions](https://github.com/maitryshah1206/fixflow/actions/runs/49741192800) passed for f1f1a06. Both Vercel Hobby projects serve the hosted bundles. [Render Free](https://dashboard.render.com/web/srv-dch3kqmk1f9s7395n950/deploys/dep-dch3kr6k1f9s7395nb9g) applied both Prisma migrations including pg_trgm during the build. This single instance uses the direct Neon TLS connection for migrations and runtime. The pooled runtime setup below is a future option. Keep releases manual and AI_MODE=mock.

Before judging, open readiness to wake the service. Verify [/api/ready](https://fixflow-ms1206.vercel.app/api/ready) through Vercel and follow the [hosted rehearsal](TESTING.md#hosted-rehearsal). Both readiness routes, the widget script and SPA deep links returned HTTP 200. The simulated checkout intentionally returned 503.

## Free-only deployment checks

- Check the account and included usage before pushing. Use a standard Linux runner within the available [GitHub Actions allowance](https://docs.github.com/en/billing/concepts/product-billing/github-actions). Avoid duplicate runs and paid capacity.
- Use a personal Vercel Hobby workspace only for an eligible [noncommercial project](https://vercel.com/legal/terms). Keep both sites on included domains.
- Use a [Render Free web service](https://render.com/docs/free) with no paid disk or add-ons. Allow time for a cold start before judging. Check available usage and overage controls.
- Use a [Neon Free project](https://neon.com/pricing) with synthetic data. Check included restore options and quotas before migrations. Keep AI_MODE=mock.
- Stop if any step requires a paid plan, billable usage or a payment commitment. Record the Actions run, revision, public URLs and live test results only after verifying them. Keep one reviewed commit for all components.

## Topology

Two independent Vercel static projects serve FixFlow and DemoMart. The web site uses a same-origin /api proxy to Render. Express checks the browser Origin and sets a host-only Secure HttpOnly session cookie. The demo site proxies only the four simulation paths, keeping failed requests on the shop origin for widget capture. The widget script and public reports use Render directly. Neon stores the private records.

## Local qualification

From fixflow use Node 24, npm ci, npm run db:generate and the [verification guide](TESTING.md). On Windows run the disposable PostgreSQL script directly. It builds the API, widget and both sites, runs the compiled server with production cookie settings and uses a loopback proxy for the generated rewrites. It never deploys. npm run release:local only builds these assets. The directories under release are generated and can be overwritten.

## Deployment sequence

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

The parent .github/workflows/ci.yml is active when this nested repository is hosted. Its counterpart inside fixflow supports standalone use. Pushes and pull requests run clean install, migrations, repeat seed, checks, builds and Playwright against a disposable PostgreSQL service. No deploy token is configured. A [manual workflow run](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) uses repository variables API_ORIGIN, WEB_ORIGIN and DEMOMART_ORIGIN to package a seven-day site artifact named with the commit SHA. Download and inspect it before any separate deployment. Keep Vercel Git auto-deploy disabled. Render must use the same reviewed commit. Repeat CI and routing checks after any release.

## Stop and rollback

If any smoke check fails, stop promotion and pause writes where necessary. Retain the previous two site artifacts, API commit, schema version and restore point. Restore compatible frontends and the previous API deployment. For incompatible schema changes restore to a separate Neon branch, check data consistency and reconcile intervening writes before switching connections. Never reset the production schema. Recheck readiness, login, issue permissions and reporting before reopening traffic. Keep live AI disabled until explicitly authorized.

## Deployment URL redirect

The [Vercel project routing rule](https://vercel.com/maitry/fixflow-ms1206/cdn/routing) runs independently of the bundle. Keep the rule enabled for the web project only. If recreating the project, restore this configuration under CDN → Routing Rules.

- Host matches `^fixflow-ms1206-[a-z0-9-]+-maitry\.vercel\.app$`
- Request path matches `^/(?!api(?:/|$))(.*)$`
- Redirect with 302 to `https://fixflow-ms1206.vercel.app/$1`

Vercel Authentication runs first on protected deployments. Share the production URL for public access. Keep the Render WEB_ORIGIN set to the exact production origin.

For regression testing, open /register and /app/issues?check=redirect#example on a deployment host with Vercel access. Verify the production hostname and identical path, query and fragment. Confirm direct production navigation does not loop. POST an empty JSON object to production /api/auth/register with X-FixFlow set to 1. Expect 400 with the production Origin and 403 with the deployment Origin.
