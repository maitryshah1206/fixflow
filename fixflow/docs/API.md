# Phase 2 HTTP API

The Express base is http://localhost:4000. Vite proxies browser calls under /api and removes that prefix. GET /health returns service and status without accessing PostgreSQL. Protected routes require the opaque session cookie. Write requests use the exact configured browser Origin and X-FixFlow header set to 1. Use application/json for bodies. The JSON limit is 32 KB.

## Accounts

| Method | Path           | Body or result                                                                                    |
| ------ | -------------- | ------------------------------------------------------------------------------------------------- |
| POST   | /auth/register | name, email and password. Creates an account, sets a cookie and returns the profile with HTTP 201 |
| POST   | /auth/login    | email and password. Returns id, name and email                                                    |
| GET    | /auth/me       | Current profile or 401                                                                            |
| POST   | /auth/logout   | Revokes the current session and clears its cookie with 204                                        |

Names have 1–80 trimmed characters. Passwords have 8–128 characters. Email is trimmed and lowercased. Login and registration share a process-local allowance of 25 requests per IP in 15 minutes. Sessions expire after seven days.

## Projects

| Method | Path                       | Permission and effect                                                                       |
| ------ | -------------------------- | ------------------------------------------------------------------------------------------- |
| GET    | /projects                  | List the caller's projects with member profiles, roles, origins, widget key and bug count   |
| POST   | /projects                  | Authenticated user supplies name and optional origins array, becomes owner and receives 201 |
| GET    | /projects/:id              | Any current member                                                                          |
| PATCH  | /projects/:id              | Owner supplies name and/or origins, up to 30 HTTP(S) origins                                |
| DELETE | /projects/:id              | Owner permanently deletes project and dependent data                                        |
| POST   | /projects/:id/key          | Owner rotates public key                                                                    |
| POST   | /projects/:id/members      | Owner supplies email of a registered user, returns 201                                      |
| DELETE | /projects/:id/members/:uid | Owner removes a non-owner and clears their assignments                                      |

## Issues

POST /projects/:id/bugs returns 201. Required example body

```json
{
  "title": "Payment failed",
  "description": "No confirmation after checkout",
  "severity": "High"
}
```

Optional fields include category, priority (1–4), assigneeId (project member or null), steps (up to 20), expected, actual, resolution and status. Use Critical, High, Medium or Low for severity. Status accepts Open, InProgress, InReview, Resolved, Closed or Reopened. Reporter, project and issue number are set by the server.

GET /projects/:id/bugs accepts page (from 1), size (1–100, default 50), q (title or description), status and severity. Returns items, total, page and size. Labels use FIX- plus number. Paths use the internal id.

GET /bugs/:id includes comments, history and selected author fields. PATCH /bugs/:id accepts a nonempty subset of creation fields. POST /bugs/:id/comments accepts body and returns the updated issue with 201. Members can use these operations. DELETE /bugs/:id requires the owner. Successful deletes return JSON with the deleted id or count.

Errors use an error string. Expect 400 for invalid data, 401 for missing or expired session, 403 for a denied write or insufficient role, 404 for inaccessible or absent records, 409 for conflicts, 413 for oversized payloads, 429 for account rate limits and 503 for unavailable services.

The widget script, public reporting, AI retry and issue relations remain future work.
