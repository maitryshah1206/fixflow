import "./store.css";
import { art } from "./art";
import {
  money,
  products,
  restoreBag,
  scenarios,
  summary,
  type Product,
  type Scenario,
} from "./catalog";
const root = document.querySelector<HTMLElement>("#root")!;
const key = /^#[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(location.hash)
  ? location.hash.slice(1)
  : "";
const storageKey = "demomart.v1." + (key || "standalone");
const web = import.meta.env.VITE_WEB_ORIGIN || "http://localhost:5173";
let bag = restoreBag(location.pathname === "/checkout" ? { studio: 1 } : {});
let discount = false,
  express = false,
  scenario: Scenario = "checkout";
let filter = "All",
  notice = "",
  error = false,
  waiting = false,
  widget = "Connect via FixFlow → Integration";
let receipt: ReturnType<typeof summary> | undefined;
try {
  const raw = sessionStorage.getItem(storageKey);
  if (raw) {
    const saved = JSON.parse(raw);
    bag = restoreBag(saved.bag);
    discount = saved.discount === true;
    express = saved.express === true;
    if (
      typeof saved.scenario === "string" &&
      Object.hasOwn(scenarios, saved.scenario)
    )
      scenario = saved.scenario;
  }
} catch {
  /* Keep the in-memory store usable when storage is unavailable. */
}
function persist() {
  try {
    sessionStorage.setItem(
      storageKey,
      JSON.stringify({ bag, discount, express, scenario }),
    );
  } catch {
    /* memory only */
  }
}
if (key) {
  const script = document.createElement("script");
  script.src =
    import.meta.env.VITE_WIDGET_URL || "http://localhost:4000/widget.js";
  script.crossOrigin = "anonymous";
  script.referrerPolicy = "no-referrer";
  script.dataset.projectKey = key;
  widget = "Connecting…";
  const state = (text: string) => {
    widget = text;
    const el = document.querySelector("#status");
    if (el) el.textContent = text;
  };
  script.onload = () =>
    state(
      document.querySelector("fixflow-widget")
        ? "Widget connected"
        : "Widget unavailable",
    );
  script.onerror = () => state("Widget unavailable · Check the API");
  document.body.append(script);
}
const icons = {
  bag: '<path d="M5 8h14l2 13H3L5 8Zm4 1V6a3 3 0 0 1 6 0v3"/>',
  reset: '<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  add: '<path d="M5 12h14M12 5v14"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
};
const icon = (id: keyof typeof icons) =>
  '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
  icons[id] +
  "</svg>";
const href = (path: string) => path + (key ? "#" + key : "");
const route = (path: string, label: string, cls = "", action = "") =>
  `<a class="${cls}" href="${href(path)}" data-nav="${path}" data-fixflow-action="${action}">${label}</a>`;
function add(p: Product, short = false) {
  return `<button class="${short ? "round" : "primary"}" data-add="${p.id}" data-fixflow-action="Add to cart" aria-label="Add ${p.name} to cart">${short ? icon("add") : icon("bag") + " Add to cart"}</button>`;
}
function catalog() {
  const items = products.filter(
    (p) => filter === "All" || p.category === filter,
  );
  return `<section class="hero"><div><small>THE DESK COLLECTION</small><h1>Make space <br/>for focus.</h1><p>Considered essentials for work and play.</p>${route("/products/studio", "Shop headphones " + icon("arrow"), "primary", "View product")}</div>
<div class="heroArt"><div class="orbit"></div>${art(products[0]).replaceAll("studio-", "hero-")}</div></section>
<div class="shelf"><h2>Shop essentials</h2><nav aria-label="Categories">${["All", "Audio", "Desk", "Everyday"].map((c) => `<button data-filter="${c}" aria-pressed="${filter === c}">${c}</button>`).join("")}</nav></div>
<section class="products">${items.map((p) => `<article><a data-nav="/products/${p.id}" data-fixflow-action="View product" href="${href("/products/" + p.id)}"><div class="photo" style="background:${p.bg}">${art(p)}</div><h3>${p.name}</h3></a><div class="row"><div><p>${p.color}</p><b>${money(p.price)}</b></div>${add(p, true)}</div></article>`).join("")}</section>`;
}
function detail(p: Product) {
  return `${route("/", "← All products", "back")}<section class="detail">
<div class="photo" style="background:${p.bg}" id="product-image">${art(p)}</div>
<article><small>${p.category} / ${p.color}</small><h1>${p.name}</h1><h2>${money(p.price)}</h2><p>${p.description}</p>
<ul>${p.specs.map((v) => "<li>" + icon("check") + v + "</li>").join("")}</ul>
${add(p)} ${route("/cart", "View cart", "secondary", "Open cart")}</article></section>`;
}
function shopping(checkout: boolean) {
  const {
    items,
    count,
    subtotal,
    shipping,
    total,
    discount: amount,
  } = summary(bag, discount, express);
  if (!count)
    return `<article class="panel empty"><h1>Your cart is empty</h1><p>Find something for your desk.</p>${route("/", "Browse products", "primary")}</article>`;
  return `${checkout ? route("/cart", "← Edit cart", "back", "Open cart") : route("/", "← Continue shopping", "back")}
<h1 class="pageTitle">${checkout ? "Checkout" : "Shopping cart"}</h1>
<section class="split"><div><article class="panel"><h2>Your bag · ${count}</h2>
${items
  .map(
    (
      p,
    ) => `<div class="item"><div class="photo" style="background:${p.bg}">${art(p)}</div><div class="grow">${route("/products/" + p.id, p.name, "itemname", "View product")}<p>${p.color}</p>
${checkout ? "Qty " + bag[p.id] : `<div class="quantity"><button aria-label="Decrease ${p.name}" data-minus="${p.id}" ${bag[p.id] === 1 ? "disabled" : ""}>−</button>${bag[p.id]}<button aria-label="Increase ${p.name}" data-plus="${p.id}" ${bag[p.id] >= 9 ? "disabled" : ""}>+</button></div>`}</div>
<div class="right"><b>${money(bag[p.id] * p.price)}</b>${checkout ? "" : `<button class="remove" data-remove="${p.id}">Remove</button>`}</div></div>`,
  )
  .join("")}
${checkout ? '<div data-fixflow-private><label>Gift note (demo only)<input placeholder="Use fictional details" id="gift" maxlength="80" autocomplete="off"/></label></div>' : ""}</article>
${checkout ? `<article class="panel"><h2>Delivery & payment</h2><p>Demo address · Studio 12, Bengaluru</p><label class="ship"><input type="radio" name="delivery" value="free" ${!express ? "checked" : ""}/>Standard · 3–5 days <b>Free</b></label><label class="ship"><input type="radio" name="delivery" value="express" ${express ? "checked" : ""}/>Express · Tomorrow <b>₹149</b></label><p>Simulated payment · No card details needed.</p></article>` : ""}</div>
<aside class="panel"><h2>Order summary</h2><div class="row">Subtotal <b>${money(subtotal)}</b></div>
<div class="row">Delivery <b>${shipping ? money(shipping) : "Free"}</b></div>
${discount ? `<div class="row savings">FLOW10 <button class="remove" id="clear">Remove coupon</button><b>−${money(amount)}</b></div>` : `<label for="code">Coupon code</label><div class="row coupon"><input data-fixflow-private id="code" placeholder="Try FLOW10" maxlength="20" autocomplete="off"/><button class="secondary" data-fixflow-action="Apply coupon" id="apply">Apply coupon</button></div>`}
<div class="row total">Total <b>${money(total)}</b></div>
${checkout ? '<button class="primary" id="order" data-fixflow-action="Place order">Place order</button>' : route("/checkout", "Checkout " + icon("arrow"), "primary", "Checkout")}
<p class="foot">Demo only · No money will be charged.</p></aside></section>`;
}
function content() {
  const path = location.pathname;
  if (path === "/cart" || path === "/checkout")
    return shopping(path === "/checkout");
  if (path === "/success" && receipt)
    return `<article class="panel empty"><small>DEMO ORDER</small><h1>Order confirmed</h1><p>${receipt.count} items • ${money(receipt.total)} · No payment or delivery was made.</p>${route("/", "Continue shopping", "primary")}</article>`;
  const item = products.find((p) => "/products/" + p.id === path);
  return item ? detail(item) : catalog();
}
function feedback(text: string, bad = false) {
  notice = text;
  error = bad;
  const el = document.querySelector<HTMLElement>("#notice");
  if (el) {
    el.textContent = text;
    el.className = bad ? "bad" : "";
  }
}
async function simulate(path: string) {
  try {
    await fetch("/api/" + path, {
      method: path === "images" ? "GET" : "POST",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
    });
  } catch {
    /* Controlled failures leave the shop usable. */
  }
}
let note = "";
root.addEventListener("input", (e) => {
  if (e.target instanceof HTMLInputElement && e.target.id === "gift")
    note = e.target.value;
});
function render(navigated = false) {
  const active = document.activeElement;
  const focus =
    active instanceof HTMLElement && root.contains(active) ? active : null;
  const action = focus
    ?.getAttributeNames()
    .find((k) =>
      ["data-add", "data-filter", "data-plus", "data-minus"].includes(k),
    );
  const selector =
    action && focus
      ? "[" + action + '="' + CSS.escape(focus.getAttribute(action)!) + '"]'
      : focus?.matches("select")
        ? "select"
        : focus?.matches("input[type=radio]")
          ? "input:checked"
          : focus?.id === "apply"
            ? "#clear"
            : focus?.id === "clear"
              ? "#code"
              : "";

  const count = summary(bag, discount, express).count;
  root.innerHTML = `<header><div class="wrap row">${route("/", "<b>D</b>DemoMart", "logo")}<nav>${route("/", "Shop")}<a id="workspace" target="_blank" rel="noreferrer">FixFlow ↗</a>${route("/cart", icon("bag") + " Cart <span>" + count + "</span>", "cart", "Open cart")}</nav></div></header>
<div class="tools" data-fixflow-private><div class="wrap row"><div class="controls"><strong>Simulation</strong>
<select aria-label="Failure scenario">${Object.entries(scenarios)
    .map(
      ([value, [name]]) =>
        `<option value="${value}" ${scenario === value ? "selected" : ""}>${name}</option>`,
    )
    .join(
      "",
    )}</select><span id="status"></span></div><button id="reset">${icon("reset")}Reset shop</button></div></div>
<main class="wrap"><div id="notice" role="status"></div>${content()}
<section class="guide"><b>Test this flow</b><p>${scenarios[scenario][1]} ${key ? "Review the evidence with Report a bug." : "To connect the reporter, launch DemoMart from your project’s Integration page."}</p></section></main>`;
  document.querySelector<HTMLAnchorElement>("#workspace")!.href =
    web + "/workspace";
  document.querySelector("#status")!.textContent = widget;
  const gift = root.querySelector<HTMLInputElement>("#gift");
  if (gift) gift.value = note;
  feedback(notice, error);
  const image = document.querySelector("#product-image");
  if (image && scenario === "image") {
    image.innerHTML = '<div class="missing">Image unavailable · 404</div>';
    void simulate("images");
  }
  persist();
  const heading = root.querySelector("h1");
  document.title = (heading?.textContent?.trim() || "Shop") + " · DemoMart";
  if (navigated || focus) {
    const next =
      !navigated && selector
        ? root.querySelector<HTMLElement>(selector + ":not(:disabled)")
        : null;
    if (next) next.focus({ preventScroll: true });
    else if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
  }
}
function navigate(path: string) {
  feedback("");
  history.pushState(null, "", href(path));
  render(true);
  window.scrollTo(0, 0);
}
window.addEventListener("popstate", () => {
  feedback("");
  render(true);
});
root.addEventListener("change", (e) => {
  const target = e.target as HTMLInputElement;
  if (target.matches("select")) {
    scenario = target.value as Scenario;
    feedback(scenarios[scenario][1]);
    render();
  }
  if (target.name === "delivery") {
    express = target.value === "express";
    render();
  }
});
root.addEventListener("click", async (e) => {
  const el = (e.target as Element).closest<HTMLElement>("button,a");
  if (!el || el.id === "workspace") return;
  if (el.dataset.nav && (e.ctrlKey || e.metaKey || e.shiftKey)) return;
  e.preventDefault();
  if (waiting) return;
  if (el.dataset.nav) {
    navigate(el.dataset.nav);
    return;
  }
  if (el.id === "reset") {
    if (
      confirm(
        "Clear this tab’s cart, coupon and delivery choice? FixFlow issues are unchanged.",
      )
    ) {
      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        /* memory only */
      }
      if (location.pathname === "/") location.reload();
      else location.replace(href("/"));
    }
    return;
  }
  if (el.dataset.filter) {
    filter = el.dataset.filter;
    feedback("");
    render();
    return;
  }
  const fail = async (path: string, message: string) => {
    waiting = true;
    try {
      await simulate(path);
      feedback(
        message + " · Simulated failure. Open Report a bug to review.",
        true,
      );
    } finally {
      waiting = false;
    }
  };
  const id =
    el.dataset.add || el.dataset.plus || el.dataset.minus || el.dataset.remove;
  if (id && products.some((p) => p.id === id)) {
    if ((el.dataset.add || el.dataset.plus) && scenario === "cart")
      return fail("cart", "Cart update failed (409)");
    if (el.dataset.remove) delete bag[id];
    else {
      if (!el.dataset.minus && bag[id] >= 9) {
        feedback("Limit of nine per item.", true);
        return;
      }
      bag[id] = (bag[id] || 0) + (el.dataset.minus ? -1 : 1);
    }
    if (!Object.keys(bag).length) {
      discount = false;
      express = false;
    }
    feedback(el.dataset.add ? "Added to cart." : "");
    render();
    return;
  }
  if (el.id === "clear") {
    discount = false;
    feedback("");
    render();
  }
  if (el.id === "apply") {
    if (scenario === "coupon")
      return fail("coupon", "Coupon validation failed (422)");
    if (
      document
        .querySelector<HTMLInputElement>("#code")
        ?.value.trim()
        .toUpperCase() !== "FLOW10"
    ) {
      feedback("Unknown code. Try FLOW10 for 10% off.", true);
      return;
    }
    discount = true;
    feedback("Coupon applied. You saved 10%.");
    render();
  }
  if (el.id === "order") {
    if (scenario === "checkout")
      return fail("checkout", "Checkout failed (503)");
    note = "";
    receipt = summary(bag, discount, express);
    bag = {};
    discount = false;
    express = false;
    navigate("/success");
  }
});
render();
