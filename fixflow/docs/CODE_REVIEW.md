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
