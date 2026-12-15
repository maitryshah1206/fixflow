# Architecture

## Running today

React Router loads the marketing and validation screens, then lazily loads Workspace. Components call useIssues in apps/web/src/data.ts. TanStack Query caches the result of a local repository backed by the browser key fixflow.sample.v1. A status change updates the sample, history and relevant charts. The theme uses a separate preference. Demo details remain on this browser until reset or storage removal.

packages/shared/data.ts defines report and analysis validation, template suggestions and the synthetic dataset. The Prisma seed consumes the same fixtures independently. The API serves liveness even with PostgreSQL offline. This separates the visual demo from infrastructure failures.

## Planned service boundary

1. Replace local list and write operations with authenticated project queries and per-record mutations. Use project IDs in query keys and clear private caches at logout. Preserve a separate local demo entry.
2. Express middleware checks session and project membership. Controllers validate requests. Services perform transactional writes through Prisma. Store a digest of a random session ID. Configure HTTP-only cookies, expiry, origin and CSRF controls for the final domains.
3. A vanilla TypeScript widget in Shadow DOM submits explicitly reviewed evidence to an isolated public write route. Limit event buffers and skip the widget's own requests. Strip query strings, dynamic identifiers and sensitive text. Never read form values, credentials, cookies, storage, headers or bodies. Exclude private elements and disable screenshots by default.
4. Save the report before calling the server-side AI service. Treat text as untrusted data. Minimize context, validate the JSON contract, label suggestions, permit a bounded retry and keep a local mock.
5. Query normalized error signatures and pg_trgm within the project. Surface at most three scored candidates for explicit linking.

The local adapter currently writes the whole demo list. Private writes must use resource-specific operations to avoid overwriting concurrent edits.
