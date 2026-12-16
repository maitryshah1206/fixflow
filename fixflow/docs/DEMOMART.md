# DemoMart walkthrough

Use fictional descriptions and a dedicated private project. No credit card, delivery address or payment service is involved.

1. Start FixFlow with PostgreSQL and npm run dev. Register or sign in at [FixFlow](http://localhost:5173/workspace) and create a project.
2. In Integration, allow the exact DemoMart origin. **Browse catalog** opens the linked store. **Open DemoMart** goes directly to checkout and supplies headphones on a fresh tab with no saved bag. The [standalone shop](http://localhost:5174/) works without a reporting destination.
3. Choose Audio, open Studio 01 headphones, add to cart, then View cart. Change quantity to two. Apply FLOW10 and choose Checkout, then Express. The ₹4,998 subtotal less ₹500 plus ₹149 delivery should be ₹4,647. The discount rounds to the nearest rupee.
4. Leave Checkout failure selected. Place order returns 503 and preserves the bag. Open Report a bug, describe what happened, inspect the evidence and give consent. A successful submission creates a real ticket.
5. Return to FixFlow and open Issues. Inspect the path, method, status and recorded actions. Analyze on demand, comment and update status. In Analytics, filter Report source to DemoMart. Expand the failed request and follow the ticket link.
6. Choose No failures in the store to complete a simulated purchase. A receipt appears and the bag empties.

| Simulation | Trigger               | Result                                           |
| ---------- | --------------------- | ------------------------------------------------ |
| Checkout   | Place order           | POST /api/checkout returns 503                   |
| Cart       | Add or increment      | POST /api/cart returns 409                       |
| Coupon     | Apply coupon          | POST /api/coupon returns 422                     |
| Image      | View a product detail | GET /api/images returns 404 and shows a fallback |

The simulation uses empty requests to Vite middleware during development and preview. The packaged shop forwards the same paths to the API's simulation routes. Only the chosen failure runs. The receipt and gift note are transient. Session storage keeps the validated bag, delivery option, discount and simulation per tab and public project key. The widget does not need access to that storage.

## Reset boundaries

- **Reset shop** clears this tab's selected shop state, reloads the catalog and drops temporary evidence. It never calls a ticket deletion API.
- **Integration → Review demo reports** lists eligible issues for the current project's owner. Check every title before confirming deletion. This permanently deletes all listed tickets and dependent comments, evidence, links, history and analyses, including resolved tickets. Changed lists require another review. Issue numbers are never rewound.
- Unmarked historical reports, manual reports and other widget origins stay intact. The separate local FixFlow sample reset only restores sample data.
- Treat the DemoMart origin as a classification hint. Use a dedicated origin and never share it with real customer traffic. A non-browser client can supply an Origin header. The marker grants no permissions.
