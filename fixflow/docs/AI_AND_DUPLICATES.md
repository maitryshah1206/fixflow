# AI analysis and duplicate review

## Local walkthrough

1. Start PostgreSQL and the app. Run npm run db:migrate on an older checkout. Sign in at /workspace and open a private project. The browser-only /app demo remains separate.
2. Create two issues with slightly different titles and the same failure, for example POST /api/checkout 503. Alternatively submit two checkout reports from the connected DemoMart widget.
3. Open an issue. Potential duplicates lists up to three same-project suggestions. Inspect each ticket, then select Link issue to record a relationship. You can also enter an existing project issue number. Unlink removes only the relationship.
4. Select Analyze issue. The default Mock AI · Local mode uses deterministic suggestions. Reload to see the saved result. Editing a source field invalidates that result.
5. Review the original report and technical evidence separately from the generated hypotheses. No suggestion changes a ticket's title, severity or status automatically.

## Optional provider

The development default is AI_MODE=mock. No key is needed. For an authorized live environment only, configure these server variables and restart the API.

```dotenv
AI_MODE=openai
OPENAI_MODEL=gpt-4.1-mini
OPENAI_API_KEY=
```

Supply the key through private backend configuration. Never prefix it with VITE_ or include it in a script tag. Only the explicit openai setting plus a nonempty key enables the provider. Use a model available to your account that supports Structured Outputs. The configured fallback model is documented [here](https://developers.openai.com/api/docs/models/gpt-4.1-mini). Availability and pricing were not tested.

A signed-in member can review the exact issue input in the UI, then confirm a potentially billable request. Public widget submissions, opening a ticket and background refresh never call OpenAI. A missing configuration selects the mock. A provider failure keeps the original ticket and any previous validated analysis. Retry explicitly. A local mock is also available when there is no saved live result.

## Data and validation

The adapter sends a limited title, description, up to five steps, expected and observed behavior and selected version 1 widget evidence. It masks routes again and withholds lines matching common credential, URL, contact and identifier patterns. Review free text because pattern checks cannot detect all personal information. Comments, account data, project credentials, screenshot geometry, timestamps, screen size and the raw user agent are excluded from the diagnostic projection.

The backend uses the [OpenAI Responses API with Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs). The system instructions treat user JSON as untrusted observations. No tools are supplied. Requests specify store=false. This setting does not establish a zero-retention guarantee.

packages/shared/analysis.ts defines a strict 11-field Zod object. Its JSON Schema supplies the provider format. Zod then enforces nonempty text, lengths, list sizes and the severity enum before any write. The adapter rejects incomplete responses, refusals, malformed JSON or invalid results. The result is plain text rendered by React. Possible causes remain unconfirmed.

## Limits and recovery

- Ten analysis requests per IP per minute. Up to 20 live jobs per project per hour in this API process. Concurrent live calls for the same issue return a conflict.
- Each live job permits at most two provider attempts, each with a 12-second timeout and 1,600 output token limit. A transport failure, HTTP 408, 429 or 5xx may trigger one delayed retry. Long Retry-After delays defer recovery to the user. A timed-out call may still incur charges.
- Limits reset on restart and are not shared between processes. Review provider spending limits and proxy settings before deployment.
- The server checks session and membership before analysis and again before saving. No network request runs inside the transaction. If the issue changed in between, refresh and retry.
- Live behavior was exercised with provider doubles. No paid request was made.

## How similarity works

PostgreSQL [pg_trgm](https://www.postgresql.org/docs/current/pgtrgm.html) compares overlapping character trigrams. The migration enables the extension and adds GIN indexes for title and description. Database roles need permission to create the extension or an administrator must install it before migration.

Candidates must be in the same project and pass the PostgreSQL similarity operator on title or description, or share a nonempty normalized signature. The query excludes the current issue and already linked reports. Let T and D be title and description similarity. The text score is the largest of 0.70T + 0.30D, 0.82T and 0.65D. A signature match uses 0.72 + 0.28 times the text score. Other candidates require a text score of at least 0.35. Rank the rounded percentage descending, breaking ties by newest issue number. These are heuristic similarity scores, not probabilities.

Widget fingerprints use the latest failure's method, masked route and status, falling back to an error classification and page. Manual reports recognize HTTP failures and common JavaScript error patterns. Normalization suppresses changing identifiers and hashes the canonical signature with SHA-256. Existing version 1 widget evidence is backfilled by migration. Older manual reports remain eligible for text matching and gain signatures when edited.

Members make the final decision. Linking records a canonical pair and adds an activity to both issues. No reports are merged or deleted.
