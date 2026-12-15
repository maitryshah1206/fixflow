# Requirements and acceptance

| Area          | Acceptance                                                                                                                                                                       | Phase   |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Local preview | Fresh install opens without a database or AI key. Create, find, update and reset synthetic reports.                                                                              | 1       |
| Accounts      | Register, sign in, retain a session across refresh, sign out and deny private reads to nonmembers.                                                                               | 2       |
| Projects      | Owners manage origins, members and public identifiers. Members work only within their projects.                                                                                  | 2       |
| Issues        | Persist title, description, priority, severity, category, status, reporter, assignee, evidence, reproduction, resolution, attachments and timestamps.                            | 2–5     |
| Widget        | Explicit consent precedes every submission. Capture only safe metadata. Screenshots default off with preview and removal. Reject oversized, excessive or disallowed submissions. | 3       |
| AI            | Preserve original reports on failure. Validate structured output, support retry and cap usage.                                                                                   | 4       |
| Similarity    | Score at most three same-project candidates. Linking requires a user action.                                                                                                     | 4       |
| Analytics     | Recalculate by project and time. Show missing-data states.                                                                                                                       | 1 and 5 |
| Demo          | Simulated storefront failure leads to a visible ticket. Reset only sample data.                                                                                                  | 5       |
| Delivery      | Test keyboard and mobile access, automate checks, document release and recovery.                                                                                                 | 6–7     |

The solo project uses one API, one PostgreSQL database, a web client and an isolated widget. The demo site is a separate host. Exclude billing, custom ML training and distributed infrastructure.
