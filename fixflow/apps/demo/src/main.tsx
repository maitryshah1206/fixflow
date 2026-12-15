import "./store.css";
document.querySelector("#root")!.innerHTML = `
<header><b>DemoMart</b><small>Simulated checkout</small></header>
<main><h1>Checkout</h1><section><article>
<h2>Your bag</h2><div class="item">
<svg role="img" aria-label="Green headphones" viewBox="0 0 140 140">
<g transform="rotate(-17 70 70)"><path d="M26 86V69C26 8 114 8 114 69V86" stroke="#173e36" stroke-width="13" fill="none"/><path d="M32 54C50 18 90 18 108 54" stroke="#649787" stroke-width="6" fill="none"/><rect x="18" y="71" width="33" height="49" rx="15" fill="#306a5a"/><rect x="39" y="68" width="15" height="54" rx="7" fill="#174339"/><rect x="89" y="71" width="33" height="49" rx="15" fill="#306a5a"/><rect x="86" y="68" width="15" height="54" rx="7" fill="#174339"/></g></svg>
<div><b>Studio 01 headphones</b><p>Forest green · Qty 1</p><b>₹2,499</b></div></div>
<div class="line" style="margin-top:22px" data-fixflow-private><label>Gift note (demo only)<input placeholder="Leave a synthetic note" maxlength="80" autocomplete="off"></label></div></article>
<article><h2>Order summary</h2><div class="row"><span>Subtotal</span>₹2,499</div><div class="row">Standard delivery <small>Free</small></div><div class="row line"><b>Total</b><b>₹2,499</b></div>
<button data-fixflow-action="Place order">Place order</button><div id="result" role="status"></div></article>
</section><aside><h2>Try FixFlow</h2><p>Select Place order to simulate a failed request. No order or payment is made. Open Report a bug to review the diagnostics.</p><div id="setup"></div></aside></main>`;
const setup = document.querySelector<HTMLElement>("#setup")!;
const key = location.hash.slice(1);
const web = import.meta.env.VITE_WEB_ORIGIN || "http://localhost:5173";
const link = document.createElement("a");
link.href = web + "/workspace";
link.textContent = "Open FixFlow workspace ↗";
if (/^[a-f0-9-]{36}$/i.test(key)) {
  const script = document.createElement("script");
  script.src =
    import.meta.env.VITE_WIDGET_URL || "http://localhost:4000/widget.js";
  script.crossOrigin = "anonymous";
  script.referrerPolicy = "no-referrer";
  script.dataset.projectKey = key;
  script.onerror = () => {
    setup.prepend("Widget unavailable. Check the API and widget build. ");
  };
  document.body.append(script);
} else
  setup.append(
    "To connect a project, open its Integration page and launch DemoMart there. ",
  );
setup.append(link);
const button = document.querySelector("button")!;
button.onclick = async () => {
  button.disabled = true;
  const result = document.querySelector<HTMLElement>("#result")!;
  try {
    await fetch("/api/checkout", {
      method: "POST",
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
  } finally {
    result.textContent =
      "Checkout failed. We could not confirm your order. This is a simulated failure.";
    button.disabled = false;
  }
};
