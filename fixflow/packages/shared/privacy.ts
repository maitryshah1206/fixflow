// Pure functions shared by the untrusted browser and the API. No host text in diagnostics.
const routes = new Set(
  "api v1 v2 v3 checkout cart payment payments order orders shop store products product category categories search wishlist account profile login register logout auth settings dashboard home shipping coupon coupons discounts submit create update delete reports bugs issues users user customers projects items inventory assets images admin billing notifications orders success failure confirm".split(
    " ",
  ),
);
export function safePath(path: string) {
  const parts = path.split(/[?#]/, 1)[0].split("/").filter(Boolean).slice(0, 8);
  return (
    "/" +
    parts
      .map((part) =>
        routes.has(part.toLowerCase()) ? part.toLowerCase() : ":id",
      )
      .join("/")
  );
}
export const actions = [
  "Open cart",
  "Add to cart",
  "Apply coupon",
  "Place order",
  "Checkout",
  "View product",
  "Sign in",
  "Search",
  "Button",
  "Link",
  "Submit",
] as const;
export const messages = [
  "TypeError: property unavailable",
  "TypeError: invalid call",
  "TypeError",
  "ReferenceError",
  "SyntaxError",
  "RangeError",
  "Script error",
  "Unhandled promise rejection",
] as const;
export function safeError(raw: string): (typeof messages)[number] {
  const text = raw.slice(0, 160).replace(/^Uncaught (?:\(in promise\) )?/, "");
  if (/^TypeError: Cannot read propert/.test(text)) return messages[0];
  if (/^TypeError: .* is not a function/.test(text)) return messages[1];
  return (
    messages.slice(2, 6).find((s) => text.startsWith(s + ":")) ?? "Script error"
  );
}
export const methods = [
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "HEAD",
  "OPTIONS",
  "OTHER",
] as const;
export const browsers = [
  "Chrome",
  "Edge",
  "Firefox",
  "Safari",
  "Other",
] as const;
export const platforms = [
  "Windows",
  "macOS",
  "Android",
  "iOS",
  "Linux",
  "Unknown",
] as const;
export const blockTypes = ["panel", "button", "media", "heading"] as const;
export const palette = {
  panel: "#e5e7f4",
  button: "#6356e5",
  media: "#a4b5d1",
  heading: "#61718e",
};
export type Block = {
  kind: (typeof blockTypes)[number];
  x: number;
  y: number;
  w: number;
  h: number;
};
export type Evidence = {
  // Set by the server only. The public input schema rejects a supplied source.
  source?: "demomart" | "widget";
  version: 1;
  path: string;
  browser: string;
  os: string;
  width: number;
  height: number;
  timestamp: string;
  errors: string[];
  failures: { method: string; route: string; status: number }[];
  interactions: string[];
  layout?: Block[];
};
// Reject suspected sensitive prose instead of silently changing a reporter's words.
export function sensitive(text: string) {
  const normalized = text.normalize("NFKC");
  return /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]|@|(?:https?:\/\/|www\.|[?&]\w+=)|\b(?:bearer|basic\s+[A-Za-z0-9+/=]{10,}|(?:password|passcode|cookie|secret|token|authorization|api[_ -]?key|session[_ -]?id)\s*[:=])|(?:\d[ ().+-]*){7}|[a-z0-9_+/=-]{28,}|\b(?:sk|ghp|github_pat|xoxb)[_-][\w-]+/i.test(
    normalized,
  );
}
