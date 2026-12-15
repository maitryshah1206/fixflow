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

## Next boundaries

The widget will submit reviewed, minimized evidence to a separate public write endpoint with origin and rate controls. It must have no private read access. Save reports before attempting model calls. Later steps include structured AI output, bounded retries, normalized error signatures and project-scoped pg_trgm suggestions.
