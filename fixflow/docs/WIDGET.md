# Embed the FixFlow reporter

## Try a real ticket locally

1. Run npm run dev from fixflow with the private database running. Sign in to http://localhost:5173/workspace and create or choose a test project.
2. Open Integration. As owner, select Allow http://localhost:5174 if necessary. This saves the exact origin for that project. Select Open DemoMart.
3. On the linked checkout page, select Place order. DemoMart returns a simulated HTTP 503. The optional gift note stays on the page.
4. Select Report a bug. Describe the issue using synthetic details, review the diagnostics and optionally add or remove the masked layout. Check the consent box and select Send report.
5. Return to Issues in the same project and open the new ticket. Check the path, POST /api/checkout status and action label. This creates a real PostgreSQL record. Owners can review and remove marked reports in Integration. Reset shop and the local sample reset leave database reports intact. See [DemoMart](DEMOMART.md).

The bare DemoMart URL shows setup instructions. The Integration link supplies a public project key through the URL fragment. The widget never includes that fragment in diagnostics.

## Install on a site

Register each exact website origin under Projects, including scheme and port. Copy the project-specific snippet from Integration. Use a classic script loaded directly from the API origin.

```html
<script
  defer
  crossorigin="anonymous"
  referrerpolicy="no-referrer"
  src="http://localhost:4000/widget.js"
  data-project-key="REPLACE_WITH_PROJECT_UUID"
></script>
```

Use HTTPS for a hosted site. Host policy must allow the script, its embedded styles and connections to the API. The API serves the script and accepts reports at a sibling path. Use a modern browser with Shadow DOM, native dialog, Fetch and AbortController support. One instance is supported per page. Shadow DOM isolates styles. Host scripts still run in the same browser context.

The public key is not a credential. It gives no access to the private dashboard. Rotation invalidates the old snippet. Remove a website from the allowlist to stop accepting reports from that origin.

## Privacy and consent

Before loading the script, explain the short-lived diagnostic buffer in the host site's notice and respect its consent requirements. Collection starts at script load in memory. Loading the script itself makes a network request. Report contents are sent only after the reporter confirms consent and presses Send.

| Evidence                   | Handling                                                                                                                                                                                                                                                                |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page                       | Up to eight approved path segments. Unknown segments become :id. No query, fragment or hostname.                                                                                                                                                                        |
| Device                     | Coarse browser and major version, OS family, screen dimensions and UTC timestamp. No raw user agent in the JSON.                                                                                                                                                        |
| Errors                     | Last four error classifications. No stack, arbitrary messages or promise rejection values.                                                                                                                                                                              |
| Requests                   | Last five failed same-origin Fetch or XMLHttpRequest calls after installation. Third-party URLs and embedded credentials are excluded. Only standard method, masked route and status. Zero indicates a network-level failure. No headers or request or response bodies. |
| Interactions               | Last eight button or link labels. No element text, input values or keystrokes.                                                                                                                                                                                          |
| Optional masked screenshot | A schematic view made of up to 48 geometry blocks with a fixed palette. No raw pixels, text, image contents or file upload. Form areas and private regions are skipped.                                                                                                 |
| Description                | Reporter-entered text, 5–600 characters. Common contact details, links, credential patterns and long digit strings are rejected. Filtering cannot identify every personal detail. Review the text before sending.                                                       |

Opening the dialog freezes the diagnostic snapshot. Editing text or changing the layout attachment clears consent. Closing clears the in-memory history. Failed delivery requires new consent to retry. An interrupted acknowledgement can leave delivery uncertain, so check the issue list before retrying.

Use data-fixflow-private on regions to exclude their actions and layout. Assign fixed labels such as data-fixflow-action="Place order" to buttons outside forms. Unsupported labels become Button or Link. See packages/shared/privacy.ts for the approved vocabulary. No host storage or cookies are read by the widget. Reports use omitted credentials and no referrer.

## Development and limits

npm run dev builds the widget before starting the three apps. Use npm run dev:widget in a separate terminal while editing widget source and refresh the host after rebuilding. npm run build -w widget emits apps/widget/dist/widget.js. Serve that file beside the API in the monorepo. The API reads the shared TypeScript privacy module with Node 24.

Browser origin checks and process-local request limits reduce unwanted submissions. They do not authenticate a reporter. Treat every field, including the consent flag and timestamp, as untrusted. Use the project's normal deletion controls to remove stored evidence. Pending work includes production proxy review, retention policy, manual assistive technology checks and a larger abuse-control strategy before a public launch.
