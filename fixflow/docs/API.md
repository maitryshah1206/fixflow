# HTTP contract

## Implemented

GET /health on port 4000 returns HTTP 200 and `{"service":"fixflow","status":"ok"}`. This checks process liveness only. It does not test PostgreSQL or an AI provider. Unknown routes return HTTP 404. The API currently accepts no bug submissions.

```powershell
Invoke-RestMethod http://localhost:4000/health
```

## Proposed routes

| Route                                        | Access                       | Behavior                                                                          |
| -------------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------- |
| POST /auth/register, POST /auth/login        | Public, limited              | Validate credentials and issue an HTTP-only session cookie                        |
| GET /auth/me, POST /auth/logout              | Session                      | Resolve identity or revoke session                                                |
| GET, POST /projects                          | Session                      | List memberships or create with owner                                             |
| PATCH, DELETE /projects/:id                  | Owner                        | Edit project and origins or remove with confirmation                              |
| POST, DELETE /projects/:id/members           | Owner                        | Manage membership without orphaning ownership                                     |
| GET, POST /projects/:id/bugs                 | Member                       | Filter and paginate or create                                                     |
| GET, PATCH, DELETE /bugs/:id                 | Member with appropriate role | Read evidence, edit or remove                                                     |
| POST /bugs/:id/comments, /bugs/:id/relations | Member                       | Record discussion or link same-project tickets                                    |
| POST /bugs/:id/analyze                       | Member, limited              | Retry analysis without recreating the report                                      |
| POST /reports                                | Public write only            | Check origin, public identifier, size, rate and consent, then validate and redact |
| GET /widget.js                               | Public                       | Deliver compiled library                                                          |

Plan for validation failures, unauthenticated requests, denied access, payload limits and rate limits. Never return private issue details from public reporting. No planned route above is active.
