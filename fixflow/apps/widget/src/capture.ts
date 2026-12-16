import {
  actions,
  methods,
  safeError,
  safePath,
  type Block,
  type Evidence,
} from "@fixflow/shared/privacy";
function attempt(fn: () => void) {
  try {
    fn();
  } catch {
    /* Diagnostics must never interrupt the host. */
  }
}
export function push<T>(items: T[], item: T, max: number) {
  if (items.length >= max) items.shift();
  items.push(item);
}
export function device(ua: string) {
  const match = ua.match(/(Edg|Firefox|FxiOS|Chrome|CriOS|Version)\/(\d{1,3})/);
  const edge = ua.match(/Edg\/(\d{1,3})/);
  const browser = edge
    ? "Edge " + edge[1]
    : !match
      ? "Other"
      : (/Firefox|FxiOS/.test(match[1])
          ? "Firefox"
          : match[1] === "Version"
            ? "Safari"
            : "Chrome") +
        " " +
        match[2];
  const os = /Android/.test(ua)
    ? "Android"
    : /iPhone|iPad|iPod/.test(ua)
      ? "iOS"
      : /Windows/.test(ua)
        ? "Windows"
        : /Mac OS/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "Unknown";
  return { browser, os };
}
const privateArea =
  "[data-fixflow-private],[contenteditable],input,textarea,select,form,iframe";
export function maskedLayout(): Block[] {
  const result: Block[] = [];
  const scale = (n: number, size: number) =>
    Math.max(0, Math.min(1000, Math.round((1000 * n) / size)));
  const nodes = document.querySelectorAll(
    "header,nav,main,section,article,aside,h1,h2,h3,button,img",
  );
  for (let i = 0; i < Math.min(nodes.length, 250) && result.length < 48; i++) {
    const el = nodes[i];
    if (el.closest(privateArea)) continue;
    const r = el.getBoundingClientRect();
    const x = scale(r.left, innerWidth),
      y = scale(r.top, innerHeight),
      w = scale(r.right, innerWidth) - x,
      h = scale(r.bottom, innerHeight) - y;
    if (w < 3 || h < 3) continue;
    const kind = el.matches("button")
      ? "button"
      : el.matches("img")
        ? "media"
        : el.matches("h1,h2,h3")
          ? "heading"
          : "panel";
    result.push({ x, y, w, h, kind });
  }
  return result;
}
export function observe(host: HTMLElement, endpoint: URL) {
  const errors: string[] = [],
    interactions: string[] = [],
    failures: Evidence["failures"] = [];
  let generation = 0;
  const record = (
    method: string,
    path: string,
    status: number,
    start: number,
  ) => {
    if (
      generation !== start ||
      (status !== 0 && (status < 400 || status > 599))
    )
      return;
    push(failures, { method, route: path, status }, 5);
  };
  const metadata = (raw: string, method: string) => {
    const url = new URL(raw, document.baseURI);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.origin !== location.origin ||
      url.username ||
      url.password ||
      (url.origin === endpoint.origin && url.pathname === endpoint.pathname)
    )
      return;
    return {
      method: methods.find((m) => m === method.toUpperCase()) ?? "OTHER",
      path: safePath(url.pathname),
      start: generation,
    };
  };
  const nativeFetch = window.fetch;
  attempt(() => {
    if (typeof nativeFetch !== "function") return;
    window.fetch = function (input, init) {
      const result = nativeFetch.call(window, input, init);
      let meta: ReturnType<typeof metadata>;
      attempt(() => {
        meta = metadata(
          typeof input === "string"
            ? input
            : input instanceof URL
              ? input.href
              : input.url,
          init?.method ?? (input instanceof Request ? input.method : "GET"),
        );
      });
      if (!meta) return result;
      const { method, path, start } = meta;
      return result.then(
        (response) => {
          attempt(() => record(method, path, response.status, start));
          return response;
        },
        (reason) => {
          attempt(() => record(method, path, 0, start));
          throw reason;
        },
      );
    };
  });
  attempt(() => {
    const original = XMLHttpRequest.prototype.open;
    const pending = new WeakMap<XMLHttpRequest, () => void>();
    XMLHttpRequest.prototype.open = function (
      this: XMLHttpRequest,
      ...args: Parameters<typeof original>
    ) {
      const result = Reflect.apply(original, this, args);
      attempt(() => {
        const prev = pending.get(this);
        if (prev) this.removeEventListener("loadend", prev);
        const [verb, raw] = args;
        if (typeof raw !== "string" && !(raw instanceof URL)) return;
        const meta = metadata(typeof raw === "string" ? raw : raw.href, verb);
        if (!meta) return;
        const finish = () =>
          attempt(() =>
            record(meta.method, meta.path, this.status, meta.start),
          );
        pending.set(this, finish);
        this.addEventListener("loadend", finish, { once: true });
      });
      return result;
    } as typeof original;
  });
  window.addEventListener("error", (e) =>
    attempt(() => {
      if (e instanceof ErrorEvent) push(errors, safeError(e.message), 4);
    }),
  );
  window.addEventListener("unhandledrejection", () =>
    attempt(() => push(errors, "Unhandled promise rejection", 4)),
  );
  document.addEventListener(
    "click",
    (e) =>
      attempt(() => {
        const target = e.target;
        if (
          !(target instanceof Element) ||
          target === host ||
          e
            .composedPath()
            .some(
              (node) => node instanceof Element && node.matches(privateArea),
            )
        )
          return;
        const button = target.closest('button,a,[role="button"]');
        if (!button) return;
        const label = actions.find(
          (value) => value === button.getAttribute("data-fixflow-action"),
        );
        push(
          interactions,
          label ?? (button.matches("a") ? "Link" : "Button"),
          8,
        );
      }),
    true,
  );
  return {
    snapshot(): Evidence {
      return {
        version: 1,
        path: safePath(location.pathname),
        ...device(navigator.userAgent),
        width: screen.width || innerWidth,
        height: screen.height || innerHeight,
        timestamp: new Date().toISOString(),
        errors: [...errors],
        failures: [...failures],
        interactions: [...interactions],
      };
    },
    reset() {
      generation++;
      errors.length = failures.length = interactions.length = 0;
    },
    send: nativeFetch.bind(window),
  };
}
