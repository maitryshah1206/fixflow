# FixFlow architecture

React Router keeps two workspaces separate. The landing page links to both. Shared charts and issue tables consume the same display model.

## Private flow

1. Register or log in. The web client in apps/web/src/remote.ts sends same-origin requests under /api. Vite forwards them to Express in development. The server stores a versioned, salted scrypt password hash. The client never persists credentials.
2. The API issues a random 32-byte session token in an HTTP-only, SameSite=Lax cookie. The Session table stores a SHA-256 digest with a seven-day expiry. Production uses a Secure cookie with the __Host- prefix. Local HTTP uses ff_local. Login replaces the current browser session and logout revokes it. The server rejects writes without a matching Origin and X-FixFlow header.
3. PrivateWorkspace checks /auth/me and queries member projects. TanStack Query keys include account and project IDs. It clears private state on logout and refreshes active views periodically. Other open workspace tabs receive account changes through BroadcastChannel when supported.
4. Express resolves private operations in serializable transactions, checking the session and current membership. Project owners control settings, key rotation, project deletion, membership and issue deletion. Members can view, create and edit issues and add comments. Assignment is limited to project members. A removed member loses database access on the next request.
5. The API paginates issues and the frontend reads batches of 100 for the selected project so its local search and charts cover the full dataset. Individual issue requests load discussion and activity. Edits send only changed fields. For larger projects move aggregate calculations into SQL and drive the table directly from paged queries.

## Demo flow

The /app routes use data.ts and fixflow.sample.v1 in local storage. Browser fixtures come from packages/shared/data.ts. Reset affects these examples only. Database seeding imports the same fixture source but does not authenticate a demo user. No private records are copied into the demo.

## Widget flow

A Vite library build emits one JavaScript IIFE for third-party pages. It reads the script URL and public project key from the current script. Shadow DOM isolates styles and a native dialog provides keyboard handling. Fetch and XMLHttpRequest observers preserve the host response and retain only normalized failure metadata. The shared privacy module contains the approved vocabulary and public data types.

The widget holds bounded diagnostic arrays in memory. A frozen preview, an optional layout sketch and explicit consent precede submission. The API validates the public contract independently, applies origin checks and throttling, then creates a Bug, BugContext JSONB evidence and a BugActivity row together. Only the existing authenticated API returns ticket data. The integration guide is in WIDGET.md.

Development and preview use Vite simulation middleware. The release build maps each DemoMart failure path to an empty response from the Express simulation routes. The shop remains a separate origin. The private web proxy removes /api before forwarding to Render. See [deployment](DEPLOYMENT.md).

## Phase 4 flow

Private issue reads run a parameterized, project-scoped PostgreSQL similarity query and return up to three suggestions alongside manually linked issues. Public reporting computes a safe signature locally. It never initiates a provider call.

A member can request analysis from the issue page. Two authenticated transactions surround the optional network request. The first reads the source, and the second rechecks project access and the issue version before saving. The Zod contract in packages/shared/analysis.ts supplies both the OpenAI schema and the local result validator. Evidence, model suggestions and human links have separate storage. The local demo remains isolated. See [AI and duplicates](AI_AND_DUPLICATES.md).

## Store and analytics

DemoMart uses client-side navigation so the Shadow DOM reporter and in-memory interaction history survive a trip from catalog to checkout. Only the public project key travels in the fragment. Vite handles simulated failures in development and preview.

Analytics uses the same Issue adapter as the list. Local calendar days group creations and resolutions independently, including older tickets resolved during the range. Mean time measures creation to recorded resolution. Breakdowns and captured failures use creation dates. Each method, route and status counts at most once per report. Missing telemetry is excluded from browser and page charts. This is a report count, not a site-wide failure rate.
