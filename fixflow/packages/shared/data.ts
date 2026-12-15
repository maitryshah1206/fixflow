import { z } from "zod";
export const projects = ["DemoMart", "Orbit Admin"];
export const statuses = [
  "Open",
  "In Progress",
  "In Review",
  "Resolved",
  "Closed",
  "Reopened",
] as const;
export const levels = ["Critical", "High", "Medium", "Low"] as const;
export const report = z.object({
  description: z.string().trim().min(5).max(600),
  severity: z.enum(levels),
});
export const analysis = z
  .object({
    title: z.string(),
    summary: z.string(),
    category: z.string(),
    suggestedSeverity: z.enum(levels),
    reproductionSteps: z.array(z.string()),
    expectedBehavior: z.string(),
    actualBehavior: z.string(),
    possibleRootCauses: z.array(z.string()),
    suggestedInvestigation: z.array(z.string()),
    suggestedTestCases: z.array(z.string()),
    missingInformation: z.array(z.string()),
  })
  .strict();
export type Issue = {
  recordId?: string;
  id: string;
  title: string;
  description: string;
  project: string;
  severity: (typeof levels)[number];
  status: (typeof statuses)[number];
  category: string;
  browser: string;
  path: string;
  error: string;
  created: number;
  updated?: number;
  resolved?: number;
  comments: string[];
  history: string[];
  assignee: string;
};
export const day = 86400000;
const rows = [
  [
    "Checkout fails on payment submission",
    "checkout",
    "API",
    "POST /api/checkout · 500",
    "I click Place order and nothing happens.",
  ],
  [
    "Login redirects back to sign in",
    "login",
    "Auth",
    "Session expired after redirect",
  ],
  [
    "Coupon applies twice after refresh",
    "cart",
    "Logic",
    "Total reduced twice",
  ],
  [
    "Product thumbnails missing on mobile",
    "products",
    "UI",
    "Image load failed",
  ],
  [
    "Cart quantity resets when editing address",
    "cart",
    "Logic",
    "Quantity changed to one",
  ],
  ["Search results overlap filter panel", "search", "UI", "Layout overflow"],
  [
    "Saved cards unavailable at checkout",
    "checkout",
    "API",
    "GET /api/cards · 503",
  ],
  [
    "Order confirmation shows wrong currency",
    "orders",
    "Logic",
    "Currency mismatch",
  ],
  [
    "Password reset link expires immediately",
    "login",
    "Auth",
    "Invalid reset link",
  ],
  ["Product gallery freezes on swipe", "products", "Performance", "Long frame"],
  ["Wishlist returns an empty list", "wishlist", "API", "GET /api/items · 502"],
  ["Shipping method cannot be selected", "checkout", "UI", "Disabled control"],
  ["Sign out leaves profile visible", "account", "Auth", "Stale view"],
  ["Discount banner covers cart icon", "cart", "UI", "Layout overflow"],
  [
    "Stock count lags after purchase",
    "products",
    "Performance",
    "Stale inventory",
  ],
  [
    "Address validation rejects valid PIN",
    "checkout",
    "Logic",
    "Invalid postal code",
  ],
  ["Order history times out", "orders", "API", "GET /api/orders · 504"],
  ["Guest cart lost after sign in", "login", "Auth", "Missing cart"],
  ["Color picker fails on keyboard input", "products", "UI", "Focus trapped"],
  ["Receipt download opens blank tab", "orders", "API", "Empty receipt"],
  ["CSV export skips final row", "reports", "Logic", "Missing row"],
  ["Team invite returns an error", "team", "API", "POST /api/invite · 500"],
  [
    "Settings page takes too long to load",
    "settings",
    "Performance",
    "Long frame",
  ],
  ["Viewer cannot sign in", "login", "Auth", "Invalid role"],
  ["Report headings clipped", "reports", "UI", "Layout overflow"],
  ["Team filter clears on navigation", "team", "Logic", "Selection lost"],
];
export function sample(now = Date.now()): Issue[] {
  return rows.map(([title, path, category, error, description], i) => {
    const created =
      now -
      [
        0.01, 0.05, 0.12, 0.25, 0.4, 1, 1.2, 2, 2.2, 2.4, 3, 4, 4.1, 5, 6, 6.2,
        8, 11, 15, 21,
      ][i % 20] *
        day;
    const status = statuses[[0, 1, 2, 0, 3, 3, 1, 4, 5, 3][i % 10]];
    return {
      id: "FIX-" + (128 - i),
      project: projects[+(i >= 20)],
      title,
      description:
        description || title + ". Observed on the " + path + " page.",
      path: "/" + path,
      error,
      category,
      status,
      severity: levels[[0, 1, 2, 3, 2, 3, 1][i % 7]],
      browser: [
        "Chrome 131",
        "Safari 18",
        "Chrome 131",
        "Firefox 133",
        "Edge 131",
      ][i % 5],
      created: Math.round(created),
      resolved: ["Closed", "Resolved"].includes(status)
        ? Math.round(created + (day * ((i % 4) + 1)) / 12)
        : undefined,
      comments: [
        "Mia · Reproduced on " + path + ". Checking the latest build.",
      ],
      history: ["Reported via demo widget", "Triaged as " + status],
      assignee: ["Alex Chen", "Mia Patel", "Sam Lee", "Unassigned"][i % 4],
    };
  });
}
export function mock(b: Issue) {
  return analysis.parse({
    title: b.title,
    summary: b.description,
    category: b.category,
    suggestedSeverity: b.severity,
    reproductionSteps:
      b.path === "/"
        ? ["Confirm the affected screen with the reporter"]
        : [
            "Open " + b.path,
            "Repeat the reported action in " + b.browser,
            "Check for " + b.error,
          ],
    expectedBehavior:
      b.path === "/checkout"
        ? "Checkout completes with an order confirmation."
        : "The action completes without errors.",
    actualBehavior: b.description,
    possibleRootCauses: [
      b.category === "API"
        ? "An upstream service may be unavailable."
        : "A state update may be missing.",
    ],
    suggestedInvestigation: [
      "Compare the affected flow with the previous release.",
    ],
    suggestedTestCases: ["Repeat with a fresh session."],
    missingInformation: ["Affected build number"],
  });
}
