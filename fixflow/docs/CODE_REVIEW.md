# Phase 1 review

| Finding                                                      | Decision                                        | Evidence                                                     |
| ------------------------------------------------------------ | ----------------------------------------------- | ------------------------------------------------------------ |
| Prisma native query library failed to load in ARM64 Node     | Use JS engine and PostgreSQL adapter            | PostgreSQL 18 seed executed twice                            |
| Initial client bundle included charts on the landing page    | Lazy-load workspace route                       | Production build emits separate landing and workspace chunks |
| Chart legend used wrong color and first frame was incomplete | Separate dot styles and disable chart animation | Dashboard screenshot reviewed again                          |
| Recent activity followed creation order after edits          | Sort by latest change                           | Activity derives from updated or created timestamps          |
| Project test found the same title in activity and table      | Scope assertion to table                        | Browser suite passed                                         |
| Server startup chained side effects                          | Use an explicit environment-file check          | ESLint passed                                                |

## Phase 2 review

- Tested anonymous, owner, member, nonmember and removed-member requests. Private operations check current membership inside the database transaction. Assignment is validated against the same project. Owner-only actions are hidden from members in the UI and enforced independently on the server.
- Reviewed session storage and expiry, production cookie settings, origin validation and direct project access. Verified the development environment file is ignored. No hosted authorization review has run.
- Fixed the post-create redirect that sent users back to the issue list. Editing now submits changed fields only. The latest write still wins for simultaneous edits to the same field.
- The PostgreSQL adapter emits a pg deprecation warning during related-record queries. Recheck compatibility before upgrading to pg 9. The current migration, tests and browser flows pass.

## Remaining review gates

Do not accept real user data in the local demo. Local storage is editable, shared by tabs and has no authorization. Use only synthetic data in /app. Private forms use /workspace. Preserve membership checks on future attachment, relation and analytics routes. Before a public rollout, add email verification and account recovery, review production proxy and rate-limit settings, and verify the final HTTPS origin. For now, membership is granted directly to an existing registered email with no invitation confirmation.

Review cookie domains, origins, CSRF, session expiry, privacy redaction, attachment retention, model quotas, database indexes and error logging before release. Similarity uses only local category or path matches. Production relevance and accessibility have not been audited.

Build output contains non-blocking Rollup warnings about annotations in Zod dependency comments. The installed ESLint 9 line was flagged as deprecated by npm. Schedule a tooling upgrade with compatible TypeScript lint packages.

## Phase 3 review

- The first rapid setup flow revealed a redundant cache refresh after project creation. The next action could be ignored while the earlier request was finishing. Removed the redundant refresh and disabled the allow-origin button during writes.
- The demo application and diagnostic preview can both display the same action. The browser regression test selects the actual checkout button by role. The latest test run passed.
- Widget metadata is untrusted even after the client has filtered it. The server validates a closed schema, masks routes again, rechecks the project at write time and never returns private ticket data. The web view renders text and validated geometry.
- A mask is more conservative than capturing raw DOM pixels. The resulting screenshot is schematic and cannot show exact colors or text clipping. Reviewers should treat it as a layout hint.
- Origin allowlisting and rate limits are abuse controls for a public endpoint. The public key does not establish reporter identity. Limit counters are per process. Private facts can still be typed into free text, so host privacy notices, retention decisions and moderation remain release considerations.
- The application observes Fetch and XMLHttpRequest calls made after initialization. Host code that replaces these APIs or cached their earlier references may reduce coverage. Only Edge was exercised locally.

## Phase 4 review

- Reviewed migration SQL before deploying it to the dedicated development cluster. Both migrations also ran on a fresh disposable PostgreSQL 18 instance.
- The member-initiated endpoint keeps external calls outside database transactions and rechecks membership and issue version before saving. Widget ingestion is independent of OpenAI availability.
- The provider receives only a filtered projection. User-entered prose is still untrusted and filters can miss sensitive information. Review the explicit input preview before enabling external processing.
- Retry and in-flight controls reduce repeated provider work. Per-process limits cannot enforce a global spending budget across restarts or multiple instances.
- Similarity is an uncalibrated ranking. Manual links do not merge records. Existing manual reports without a signature can match by text. Same-project validation lives in the API.
- Inspected the private analysis and match panels in an Edge screenshot. Production provider access, real response quality and live latency were not measured.

## Phase 5 review

The widget submission schema rejects client-provided source markers. Origin classification does not authorize deletion. Only an authenticated owner can delete the reviewed project subset. The revision hashes ticket IDs, numbers, titles and update times. It is not a backup or a lock on individual comments. A dedicated disposable demo project is recommended. Avoid mixing customer traffic with test traffic.

## Phase 6 review

- The same navigation hook handles focus, Escape, desktop resize and scroll restoration in both workspaces. Browsers differ in whether they focus clicked buttons and include links in their default Tab sequence. The report trigger receives focus before opening the dialog. The mobile drawer follows its visible controls explicitly.
- Theme controls previously had independent state. They now read a shared document state and update together. Denied theme storage no longer blocks application startup.
- Widget Fetch and XHR capture excludes other origins and embedded URL credentials. This deliberately omits APIs on separate subdomains. Actions from marked private regions are excluded along the composed event path. URL masking and schema checks still apply. The API defaults to no-store, nosniff and no-referrer headers.
- The diagnostic vocabulary limits technical context. A prose filter cannot detect all personal information. Keep the consent preview, use synthetic examples and avoid adding raw text, credentials or request bodies to diagnostics.
- The existing PostgreSQL driver concurrency deprecation needs a separate adapter compatibility review. No production permissions, rate limits or migration history were changed.

## Phase 7 review

Generated web and shop bundles isolate the private proxy from the four public simulation paths. The test proxy binds to localhost and checks a fixed upstream. The rehearsal exercises production cookie attributes on loopback. Provider routing, origin preservation, real TLS and client attribution still require staging checks. Only public sites are eligible for manual artifact upload. Credentials, database exports, local environment files and test traces are excluded from the configured artifact path.
