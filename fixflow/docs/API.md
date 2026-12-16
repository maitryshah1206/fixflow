# FixFlow HTTP API

The Express base is http://localhost:4000. Vite proxies browser calls under /api and removes that prefix. GET /health returns service and status without accessing PostgreSQL. Protected routes require the opaque session cookie. Private write requests use the exact configured browser Origin and X-FixFlow header set to 1. Use application/json for bodies. The private JSON limit is 32 KB.

## Release endpoints

GET /ready runs a database check for the Bug signature column and pg_trgm similarity function. Expect HTTP 200 with status ready or 503 with status unavailable. It does not return connection details.

The demo site forwards only POST /api/checkout, POST /api/cart, POST /api/coupon and GET /api/images to the matching /simulation/ paths. These public routes return empty 503, 409, 422 and 404 responses respectively. They do not make purchases or write tickets. The host widget submits separately after consent.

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

## Public reporting

GET /widget.js serves the classic IIFE bundle with cross-origin script loading enabled. Build the widget first. The API returns 503 if the artifact is unavailable.

OPTIONS and POST /reports/:key require a current UUID widget key and an exact registered browser Origin. OPTIONS returns 204 on success. Allowed cross-origin requests use Content-Type only, without credentials. The Express public router runs before the session guard. POST accepts uncompressed JSON up to 16 KB, requires literal consent true and permits no extra fields.

```json
{
  "description": "Checkout did not finish",
  "consent": true,
  "context": {
    "version": 1,
    "path": "/checkout",
    "browser": "Chrome 131",
    "os": "Windows",
    "width": 1280,
    "height": 720,
    "timestamp": "2026-12-15T10:30:00.000Z",
    "errors": [],
    "failures": [{ "method": "POST", "route": "/api/checkout", "status": 503 }],
    "interactions": ["Place order"]
  }
}
```

Optional context.layout contains up to 48 typed rectangles with coordinates normalized to 0–1000. See [WIDGET.md](WIDGET.md) and packages/shared/privacy.ts. The server rechecks the project and origin within the write transaction. A successful POST returns 201 with only `{"accepted":true}`. No private issue ID, profile, cookie or project data is returned. A GET to the submission path has no handler.

The per-minute limits are 90 preflights per client IP, 10 POST attempts per client IP and 60 POST attempts per allowed project. Limits are process-local. Invalid payloads return 400, missing permission 403, oversized JSON 413 and throttled requests 429. The browser can show a generic delivery failure for CORS denials. See the member routes below.

## Analysis and related reports

GET /bugs/:id includes analysis (nullable), analysisMode, candidates and links. When live mode is enabled it also includes the minimized analysisInput for member review. The analysis object contains mode, result and updatedAt. A valid result has all 11 fields defined in packages/shared/analysis.ts. See [analysis and duplicates](AI_AND_DUPLICATES.md).

POST /bugs/:id/analyze is member-only. Send `{"mode":"mock"}` for local templates. A live request uses mode openai and updatedAt copied from the latest bug response. The server checks the configured mode, caller access and report version. Successful output is stored and returned with HTTP 200. Repeat the action to retry. Conflicts return 409, usage limits 429 and unusable provider responses 502. Existing report fields are never replaced by suggestions.

POST /bugs/:id/relations accepts either targetId (the other internal ID) or number (the numeric part of FIX-42). DELETE /bugs/:id/relations/:targetId removes the connection. Responses include a linked boolean. Only current members may link two different issues inside one project. Reversed links represent the same pair. Existing pairs return 409 on repeated creation. Candidates are capped at three and contain id, number, title, status, similarity and signatureMatch.

## Owner-only DemoMart cleanup

GET /projects/:id/demo-reports returns {items, revision}. Items contain id, number, title and updatedAt in descending number order. POST /projects/:id/demo-reset accepts {confirm: true, revision} with the normal private write headers. It recomputes the snapshot in the authenticated transaction and returns {count}. On 409, refresh and review before submitting again. A fresh empty review deletes zero rows. See [DemoMart](DEMOMART.md).
