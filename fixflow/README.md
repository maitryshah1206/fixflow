# FixFlow

[Three-minute demo video](https://github.com/maitryshah1206/fixflow/raw/refs/heads/main/fixflow/docs/submission/FixFlow-Demo.mp4) · [English captions](docs/submission/FixFlow-Demo.srt) · [Evidence pack](docs/FixFlow-Evidence-Pack.zip)

[FixFlow](https://fixflow-ms1206.vercel.app) · [DemoMart](https://demomart-ms1206.vercel.app) · [API readiness](https://fixflow-api-ms1206.onrender.com/ready)

For real tickets, register with synthetic details, create a project and open Integration. Allow DemoMart and choose Browse catalog. The sample workspace runs locally. The hosted API uses mock AI and may take a minute to wake up.

**Stop chasing bugs. Start fixing them.**

A GeeksforGeeks hackathon project for turning short bug reports into developer tickets. Phase 7 packages both Vercel sites, the Render API and a Neon migration procedure. The local release rehearsal runs against compiled services and disposable PostgreSQL. See the [browser test guide](docs/TESTING.md). A separate local demo still works without a database. AI defaults to a clearly labeled local mock.

[Judge brief (PDF)](docs/submission/FixFlow.pdf) · [Submission text and demo script](docs/SUBMISSION.md) · [Approval and deployment guide](docs/DEPLOYMENT.md)

## Start in Windows PowerShell

Use Node 24 with npm. From the parent repository run

```powershell
Set-Location .\fixflow
npm.cmd ci
npm.cmd run db:generate
npm.cmd run dev
```

For an existing install just run `npm.cmd run dev`. Use `npm.cmd install` when changing dependencies. Stop with Ctrl+C. No environment variables or database are required for the preview.

- [Register](http://localhost:5173/register), [log in](http://localhost:5173/login) or [resume a private workspace](http://localhost:5173/workspace)
- [Web](http://localhost:5173) and [local workspace](http://localhost:5173/app)
- [API liveness](http://localhost:4000/health)
- [DemoMart checkout](http://localhost:5174/checkout) and [widget script](http://localhost:4000/widget.js)

## Report a real issue from DemoMart

Follow the [Phase 5 walkthrough](docs/DEMOMART.md) for the [catalog](http://localhost:5174/), four failures, mobile checkout, analytics and reset. Local defaults work without additional configuration. Reserve DEMOMART_ORIGIN for demo traffic.

Use a private test project. Open Integration, allow the DemoMart origin and choose Open DemoMart. Select Place order to simulate HTTP 503, then Report a bug. Review the redacted diagnostics and check consent before sending. Open Issues in FixFlow to inspect the new report. Launching directly without a linked project displays setup instructions.

[Widget installation and privacy guide](docs/WIDGET.md) · npm run dev builds the script at startup. Use npm run dev:widget for automatic rebuilds while editing the widget. The widget does not need a provider key.

## Analyze and compare reports

For existing installations run `npm.cmd run db:migrate` to enable pg_trgm and its indexes. Open an issue in a private project and choose Analyze issue. Review the unconfirmed suggestions alongside the evidence. Create another report with similar wording or the same failed request to test matching. Inspect a candidate and choose Link issue or Unlink. No automatic merges occur.

See [AI setup and duplicate scoring](docs/AI_AND_DUPLICATES.md) for provider configuration, data minimization, limits and the local walkthrough.

## Two-minute demo walkthrough

1. Change the example report on the home page. Open its ticket. Point out which fields are sample observations and which are template suggestions.
2. Open Dashboard. Report a bug using fictional details, post a comment and mark it Resolved.
3. Search by ID, then compare the project metrics and change the analytics range. Switch to Orbit Admin to see the second dataset.
4. In Settings, reset the two sample projects. Reset affects only this browser's FixFlow sample key. Theme is retained.

## Private workspaces on Windows

For this development machine, a dedicated PostgreSQL 18 cluster is configured under %LOCALAPPDATA%\\FixFlow\\postgres18. It listens on 127.0.0.1 port 55467 and runs without installing a Windows service. Keep the ignored .env private and backed up. Its generated database login is required to reconnect. The app stores accounts and projects in PostgreSQL.

After restarting Windows, from fixflow run

```powershell
.\\scripts\\local-db.ps1
npm.cmd run dev
```

For a new checkout using the helper, run it before creating .env, then run npm.cmd run db:migrate before starting the app. The helper creates a new cluster and application database role only on first use. It refuses to overwrite an existing .env. Stop the dedicated cluster with `.\\scripts\\local-db.ps1 -Stop` after stopping the app.

Register, create a project, then choose Report bug. Use Projects to change the name and allowed origins or add a teammate who has already registered. Integration shows the public key and example snippet. Project owners can rotate keys and remove members. Members can report, assign, update and comment on issues. Owners can also delete issues and projects.

## Alternative PostgreSQL setup

Use an empty development database. In pgAdmin create a database named fixflow owned by a local development role, or run the following with an existing role allowed to create databases. Adjust the PostgreSQL version and role as needed.

```powershell
& 'C:\Program Files\PostgreSQL\18\bin\createdb.exe' -U postgres -h localhost -p 5432 fixflow
Copy-Item .env.example .env
```

Edit DATABASE_URL in .env with the actual role, URL-encoded password, port and database. For hosted development use an existing Neon development branch and paste its direct PostgreSQL connection string including SSL parameters instead. Keep .env private. The migration modifies the database you specify.

```powershell
npm.cmd run db:generate
npm.cmd run db:migrate
# Optional synthetic fixtures for development only
npm.cmd run db:seed
```

The passwordless seed identity cannot sign in. /app always uses local examples. PORT defaults to 4000 and WEB_ORIGIN defaults to http://localhost:5173 in development. Use localhost consistently. Vite forwards /api to the API server. Set API_TARGET in the Vite process environment for a different API address. AI_MODE defaults to mock. Only the backend uses OPENAI_MODEL and OPENAI_API_KEY.

## Engineering notes

See [roadmap](docs/ROADMAP.md), [checklist](docs/PROGRESS.md), [architecture](docs/ARCHITECTURE.md), [database](docs/DATABASE.md), [testing](docs/TESTING.md), [review](docs/CODE_REVIEW.md), [journal](docs/CODEX_JOURNAL.md) and [deployment](docs/DEPLOYMENT.md).
