# PostgreSQL data model

The schema and initial migration live under apps/api/prisma. Run the development setup in README.md. The client uses Prisma 6 with engineType client and @prisma/adapter-pg so native query library architecture does not constrain Node on Windows ARM64.

| Models                 | Purpose and constraints                                                                                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| User, Session          | Unique email, optional password hash for sample identities, unique session digest and indexed expiry. Never authenticate the passwordless seed identity.           |
| Project, ProjectMember | Public unique widget key, origin list and one role per user/project pair.                                                                                          |
| Bug                    | Unique internal ID and numeric ticket number. Scope queries by project, status and creation time or by project and signature. Reporter and assignee may be absent. |
| BugContext, AIAnalysis | One row per bug for JSONB evidence and one for versionable suggestions with a mode label.                                                                          |
| Comment, BugActivity   | Timeline indexed by bug and creation time.                                                                                                                         |
| BugRelation            | Canonical ordered pair with a composite primary key. The API rejects self-links and cross-project pairs.                                                           |
| Attachment             | Metadata and unique storage object key. Uploads are disabled.                                                                                                      |

All models have created and updated times. Dependent evidence and timeline records cascade with their bug. Status enums use InProgress and InReview internally. The private client maps them to readable UI labels. Browser fixture IDs are stable demo labels. Private issue labels use FIX- plus the database number. The API uses internal IDs for lookups.

Seeding runs in a transaction and uses stable sample IDs with upsert and no update. It creates a sample user, two projects, 26 bugs with contexts, comments, activities and mock analyses. Reruns preserve existing rows. Seeding is separate from browser reset.

Migration 202612150002_similarity installs pg_trgm, builds GIN indexes for titles and descriptions, and backfills version 1 widget error signatures. The deployment role must be able to enable pg_trgm or have it installed in advance.

## Phase 2

The existing migration already covered accounts, roles and issue CRUD. No schema migration was needed. The dedicated Windows cluster uses port 55467, a local application role and a generated database password stored in the ignored .env. Keep that file private and separate from shared project archives. The cluster is for development only. The bootstrap administrator password is generated and discarded. The application role owns the fixflow database.

Protected operations run inside serializable Prisma transactions. Session expiry is checked on access. Sign-in prunes expired sessions for that account. Comments and status changes write activity in the same transaction. Resolving or closing records the first completion time, and reopening resets it. Member removal clears assignments while preserving authorship of existing reports and comments.

## Phase 3

Widget reports use the existing schema. A single transaction creates an anonymous Bug, its version 1 JSONB BugContext and an activity recording reported consent. The server chooses the project from the current key and allowed origin. Priority defaults to 2 and severity to Medium. The first 100 characters of the normalized description form the title. Failed requests suggest API as the initial category. A classified script error without a failed request gives JavaScript. Other reports start as Other. The optional layout is validated geometry stored inside evidence. No file or screenshot binary is stored.

## Phase 4

The existing signature column stores a SHA-256 fingerprint of normalized failure metadata. The private query compares it alongside text similarity. AIAnalysis stores one current validated result per issue with mock or openai provenance. Edits to title, description, steps, expected or actual behavior invalidate the saved analysis in the edit transaction. A failed provider attempt does not overwrite a previous result.

BugRelation pairs are sorted by internal ID and read in both directions. The existing composite key prevents duplicate canonical pairs. Link and unlink activity is written to both issue histories. The application layer enforces same-project membership and prevents self-links.

## DemoMart provenance

New widget reports store evidence.source in existing BugContext JSONB. The server assigns demomart for the configured exact demo origin and widget otherwise. No migration or backfill is needed. Only matching anonymous tickets in the selected project are eligible for cleanup. Existing foreign key cascades remove dependent records.
