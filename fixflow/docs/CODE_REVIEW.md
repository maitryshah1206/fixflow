# Phase 1 review

| Finding                                                      | Decision                                        | Evidence                                                     |
| ------------------------------------------------------------ | ----------------------------------------------- | ------------------------------------------------------------ |
| Prisma native query library failed to load in ARM64 Node     | Use JS engine and PostgreSQL adapter            | PostgreSQL 18 seed executed twice                            |
| Initial client bundle included charts on the landing page    | Lazy-load workspace route                       | Production build emits separate landing and workspace chunks |
| Chart legend used wrong color and first frame was incomplete | Separate dot styles and disable chart animation | Dashboard screenshot reviewed again                          |
| Recent activity followed creation order after edits          | Sort by latest change                           | Activity derives from updated or created timestamps          |
| Project test found the same title in activity and table      | Scope assertion to table                        | Browser suite passed                                         |
| Server startup chained side effects                          | Use an explicit environment-file check          | ESLint passed                                                |

## Remaining review gates

Do not accept real user data in the local demo. Local storage is editable, shared by tabs and has no authorization. Browser forms only validate. Replace whole-list saves with guarded writes per resource. Validate project membership on every private route including indirect attachment, relation and analytics queries.

Review cookie domains, origins, CSRF, session expiry, privacy redaction, attachment retention, model quotas, database indexes and error logging before release. Similarity uses only local category or path matches. Production relevance and accessibility have not been audited.

Build output contains non-blocking Rollup warnings about annotations in Zod dependency comments. The installed ESLint 9 line was flagged as deprecated by npm. Schedule a tooling upgrade with compatible TypeScript lint packages.
