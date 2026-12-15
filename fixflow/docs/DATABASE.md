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

All models have created and updated times. Dependent evidence and timeline records cascade with their bug. Status enums use InProgress and InReview internally. The private client maps them to readable UI labels. Browser fixture IDs are stable demo labels. Private issue labels use FIX- plus the database number. The API uses internal IDs for lookups.

Seeding runs in a transaction and uses stable sample IDs with upsert and no update. It creates a sample user, two projects, 26 bugs with contexts, comments, activities and mock analyses. Reruns preserve existing rows. Seeding is separate from browser reset.

The initial migration contains no pg_trgm extension or similarity index. Add them in Phase 4 after checking availability in development and staging.

## Phase 2

The existing migration already covered accounts, roles and issue CRUD. No schema migration was needed. The dedicated Windows cluster uses port 55467, a local application role and a generated database password stored in the ignored .env. Keep that file private and separate from shared project archives. The cluster is for development only. The bootstrap administrator password is generated and discarded. The application role owns the fixflow database.

Protected operations run inside serializable Prisma transactions. Session expiry is checked on access. Sign-in prunes expired sessions for that account. Comments and status changes write activity in the same transaction. Resolving or closing records the first completion time, and reopening resets it. Member removal clears assignments while preserving authorship of existing reports and comments.

## Phase 3

Widget reports use the existing schema. A single transaction creates an anonymous Bug, its version 1 JSONB BugContext and an activity recording reported consent. The server chooses the project from the current key and allowed origin. Priority defaults to 2 and severity to Medium. The first 100 characters of the normalized description form the title. Failed requests suggest API as the initial category. A classified script error without a failed request gives JavaScript. Other reports start as Other. The optional layout is validated geometry stored inside evidence. No file or screenshot binary is stored.
