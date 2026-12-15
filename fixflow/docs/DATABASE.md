# PostgreSQL data model

The schema and initial migration live under apps/api/prisma. Run the development setup in README.md. The client uses Prisma 6 with engineType client and @prisma/adapter-pg so native query library architecture does not constrain Node on Windows ARM64.

| Models                 | Purpose and constraints                                                                                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| User, Session          | Unique email, optional password hash for sample identities, unique session digest and indexed expiry. Never authenticate the passwordless seed identity.           |
| Project, ProjectMember | Public unique widget key, origin list and one role per user/project pair.                                                                                          |
| Bug                    | Unique internal ID and numeric ticket number. Scope queries by project, status and creation time or by project and signature. Reporter and assignee may be absent. |
| BugContext, AIAnalysis | One row per bug for JSONB evidence and one for versionable suggestions with a mode label.                                                                          |
| Comment, BugActivity   | Timeline indexed by bug and creation time.                                                                                                                         |
| BugRelation            | Directed pair with a composite primary key. Add same-project and self-link enforcement before enabling writes.                                                     |
| Attachment             | Metadata and unique storage object key. Uploads are disabled.                                                                                                      |

All models have created and updated times. Dependent evidence and timeline records cascade with their bug. Status enums use InProgress and InReview internally. Map them to readable UI labels when building the API. Browser fixture IDs are stable demo labels. Future API labels should use the database number.

Seeding runs in a transaction and uses stable sample IDs with upsert and no update. It creates a sample user, two projects, 26 bugs with contexts, comments, activities and mock analyses. Reruns preserve existing rows. Seeding is separate from browser reset.

The initial migration contains no pg_trgm extension or similarity index. Add them in Phase 4 after checking availability in development and staging.
