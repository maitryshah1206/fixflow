# User stories

1. As a judge I can enter without credentials, change a sample report, open the corresponding ticket and reset my changes. Verify by refreshing after a status edit.
2. As a tester I want to review the page path and failed request before sharing. Cancel must leave no persisted submission. Removing a screenshot must remove it from the payload.
3. As a developer I want to distinguish a captured HTTP 500 from a possible explanation. AI failure must leave the original report readable and retryable.
4. As a maintainer I want to filter critical issues, assign work, record resolution and discuss a fix. Changes should appear in history.
5. As an owner I want to add a member and manage permitted origins. Removing membership must revoke access on the next request.
6. As a lead I want to compare weekly reports and resolutions and identify affected pages without mixing projects.

Story 1 runs locally. The private workspace supports assignment and discussion in story 4, owner operations in story 5 and project-scoped charts in story 6. Story 2 now uses a reviewed snapshot of safe diagnostics. Story 3 separates captured facts from suggestions and supports retry. The provider adapter has been tested using synthetic responses. See PROGRESS.md for partial implementations.
