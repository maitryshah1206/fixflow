# FixFlow contributor guide

Read README.md, docs/PROGRESS.md and the latest docs/CODEX_JOURNAL.md entry first. Keep a runnable local demo at every phase. Do not publish, provision services or use paid APIs without authorization.

- Use npm from fixflow. Keep package-lock.json. Use Node 24, strict TypeScript, ESM and Prettier defaults. Use npm.cmd on Windows if script execution is restricted.
- Run npm run dev, npm run format, npm run lint, npm run typecheck, npm test, npm run test:e2e and npm run build. Run .\scripts\test-postgres.ps1 on Windows for the isolated database and two-user browser suites. See docs/TESTING.md for browsers. Do not run FIXFLOW_DB_TESTS against a persistent database.
- Run npm run db:generate after schema changes. Review new SQL before npm run db:migrate. Use npm run db:seed only on development databases. Keep Prisma's JS engine and pg adapter for Windows ARM64.
- Keep React Router routes and reusable components in apps/web/src. Use Lucide, Inter, Tailwind utilities and the shared CSS tokens. The shadcn-style Button source is local under components/ui. Check keyboard, mobile, dark theme and empty states.
- Keep sample I/O behind data.ts and private I/O behind remote.ts with TanStack Query. Use /app for samples and /workspace for private data. Share domain contracts in packages/shared. Preserve explicit demo labeling. Keep browser sample storage separate from future authenticated data.
- Route Express requests through middleware, controllers, services and Prisma. Validate inputs with Zod. Enforce project membership on the server. Never trust a widget key for reads. Use only redacted, consented evidence. Never store secrets in Vite or logs.
- Add regression tests alongside changes. Update docs/PROGRESS.md and docs/CODEX_JOURNAL.md after meaningful phases with real evidence and remaining gaps. Keep both workflow paths aligned while fixflow is nested in the parent repository.
- Read docs/WIDGET.md before editing the public reporter. Run npm run build -w widget or npm run dev:widget. Keep the widget a dependency-light classic script. Preserve the fixed diagnostic vocabulary and independent server validation. Do not send host text, raw screenshots, request contents or identifying values. The public router must remain write-only for reports.
