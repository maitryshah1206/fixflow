# FixFlow

**Stop chasing bugs. Start fixing them.**

A GeeksforGeeks hackathon project for turning short bug reports into developer tickets. Phase 1 is an interactive, local prototype. All workspace data is synthetic. No real login, AI calls, website capture or remote persistence are enabled.

## Start in Windows PowerShell

Use Node 24 with npm. From the parent repository run

```powershell
Set-Location .\fixflow
npm.cmd ci
npm.cmd run db:generate
npm.cmd run dev
```

For an existing install just run `npm.cmd run dev`. Use `npm.cmd install` when changing dependencies. Stop with Ctrl+C. No environment variables or database are required for the preview.

- [Web](http://localhost:5173) and [local workspace](http://localhost:5173/app)
- [API liveness](http://localhost:4000/health)
- [DemoMart scaffold](http://localhost:5174) for the future host website

## Two-minute walkthrough

1. Change the example report on the home page. Open its ticket. Point out which fields are sample observations and which are template suggestions.
2. Open Dashboard. Report a bug using fictional details, post a comment and mark it Resolved.
3. Search by ID, then compare the project metrics and change the analytics range. Switch to Orbit Admin to see the second dataset.
4. In Settings, reset the two sample projects. Reset affects only this browser's FixFlow sample key. Theme is retained.

## Optional PostgreSQL

Use an empty development database. In pgAdmin create a database named fixflow owned by a local development role, or run the following with an existing role allowed to create databases. Adjust the PostgreSQL version and role as needed.

```powershell
& 'C:\Program Files\PostgreSQL\18\bin\createdb.exe' -U postgres -h localhost -p 5432 fixflow
Copy-Item .env.example .env
```

Edit DATABASE_URL in .env with the actual role, URL-encoded password, port and database. For hosted development use an existing Neon development branch and paste its direct PostgreSQL connection string including SSL parameters instead. Keep .env private. The migration modifies the database you specify.

```powershell
npm.cmd run db:generate
npm.cmd run db:migrate
npm.cmd run db:seed
```

Seeding does not switch the web UI away from local demo data. PORT defaults to 4000. AI_MODE, OPENAI_MODEL and OPENAI_API_KEY are reserved for later backend work.

## Engineering notes

See [roadmap](docs/ROADMAP.md), [checklist](docs/PROGRESS.md), [architecture](docs/ARCHITECTURE.md), [database](docs/DATABASE.md), [testing](docs/TESTING.md), [review](docs/CODE_REVIEW.md), [journal](docs/CODEX_JOURNAL.md) and [deployment](docs/DEPLOYMENT.md).
