import { palette, sensitive, type Evidence } from "@fixflow/shared/privacy";
import { observe, maskedLayout } from "./capture";
import { surface } from "./surface";

function mount(endpoint: URL) {
  if (
    document.querySelector("fixflow-widget") ||
    typeof window.fetch !== "function" ||
    !window.HTMLDialogElement
  )
    return;
  const host = document.createElement("fixflow-widget");
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = surface;
  const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  const dialog = get<HTMLDialogElement>("dialog"),
    form = get<HTMLFormElement>("form"),
    launch = get("#launch");
  const consent = get<HTMLInputElement>("#consent"),
    description = get<HTMLTextAreaElement>("#description");
  const send = get<HTMLButtonElement>("#send"),
    feedback = get("#feedback"),
    attach = get<HTMLButtonElement>("#attach");
  const preview = get<HTMLCanvasElement>("#preview"),
    success = get("#success"),
    close = get<HTMLButtonElement>("#close");
  const data = observe(host, endpoint);
  let evidence: Evidence | undefined,
    busy = false;
  function sync() {
    send.disabled =
      busy ||
      !consent.checked ||
      description.value.trim().length < 5 ||
      sensitive(description.value);
    send.textContent = busy ? "Sending…" : "Send report";
    consent.disabled =
      description.disabled =
      attach.disabled =
      close.disabled =
        busy;
  }
  function changed() {
    consent.checked = false;
    feedback.textContent = sensitive(description.value)
      ? "Remove links, credentials, long numbers and contact details."
      : description.value && description.value.trim().length < 5
        ? "Write at least five characters."
        : "";
    sync();
  }
  function show() {
    if (dialog.open) return;
    form.reset();
    success.hidden = true;
    form.hidden = false;
    preview.hidden = true;
    attach.textContent = "+ Add masked screenshot";
    get<HTMLDetailsElement>("details").open = true;
    evidence = data.snapshot();
    const {
      path,
      browser,
      os,
      width,
      height,
      timestamp,
      errors,
      failures,
      interactions,
    } = evidence;
    const fields = [
      ["Page", path],
      ["Device", browser + " · " + os + " · " + width + " × " + height],
      ["Time", timestamp],
      ["Errors", errors.join("\n")],
      [
        "Requests",
        failures
          .map(
            (f) =>
              f.method +
              " " +
              f.route +
              " · " +
              (f.status || "network failure"),
          )
          .join("\n"),
      ],
      ["Actions", interactions.join(" → ")],
    ];
    const dl = get("dl");
    dl.replaceChildren();
    for (const [key, value] of fields) {
      if (!value) continue;
      const dt = document.createElement("dt"),
        dd = document.createElement("dd");
      dt.textContent = key;
      dd.textContent = value;
      dl.append(dt, dd);
    }
    changed();
    dialog.showModal();
    dialog.scrollTop = 0;
    launch.hidden = true;
  }
  launch.onclick = () => {
    try {
      show();
    } catch {
      launch.textContent = "Reporting unavailable";
    }
  };
  // Native close events are queued. Reset now so a later event cannot clear
  // diagnostics collected after dismissal or a newly opened draft.
  function dismiss() {
    if (busy) return;
    data.reset();
    evidence = undefined;
    form.reset();
    get("dl").replaceChildren();
    preview.width = 680;
    launch.hidden = false;
    dialog.close();
    launch.focus();
  }
  dialog.oncancel = (e) => {
    e.preventDefault();
    dismiss();
  };
  close.onclick = get("#done").onclick = dismiss;
  description.oninput = changed;
  consent.onchange = sync;
  attach.onclick = () => {
    if (!evidence || busy) return;
    changed();
    if (evidence.layout) {
      delete evidence.layout;
      preview.hidden = true;
      preview.width = 680;
      attach.textContent = "+ Add masked screenshot";
      return;
    }
    try {
      const layout = maskedLayout(),
        ctx = preview.getContext("2d");
      if (!ctx || !layout.length) throw new Error();
      ctx.clearRect(0, 0, 680, 256);
      for (const b of layout) {
        ctx.fillStyle = palette[b.kind];
        ctx.fillRect(0.68 * b.x, 0.256 * b.y, 0.68 * b.w, 0.256 * b.h);
      }
      evidence.layout = layout;
      preview.hidden = false;
      attach.textContent = "Remove screenshot";
    } catch {
      feedback.textContent =
        "No safe layout available. You can still send the report.";
    }
  };
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (
      !dialog.open ||
      busy ||
      !consent.checked ||
      !evidence ||
      sensitive(description.value) ||
      description.value.trim().length < 5
    )
      return;
    busy = true;
    feedback.textContent = "";
    sync();
    const timer = new AbortController();
    const timeout = setTimeout(() => timer.abort(), 12000);
    try {
      const response = await data.send(endpoint, {
        method: "POST",
        mode: "cors",
        credentials: "omit",
        redirect: "error",
        referrerPolicy: "no-referrer",
        headers: { "Content-Type": "application/json" },
        signal: timer.signal,
        body: JSON.stringify({
          description: description.value.trim(),
          consent: true,
          context: evidence,
        }),
      });
      if (response.status !== 201) throw new Error();
      data.reset();
      evidence = undefined;
      form.reset();
      form.hidden = true;
      success.hidden = false;
      get("#done").focus();
    } catch {
      consent.checked = false;
      feedback.textContent =
        "Delivery could not be confirmed. Check your connection or the website setup, then try again later.";
    } finally {
      clearTimeout(timeout);
      busy = false;
      sync();
    }
  };
  document.body.append(host);
}

function init() {
  const script = document.currentScript as HTMLScriptElement | null;
  const key = script?.dataset.projectKey;
  if (
    !script?.src ||
    !key ||
    !/^([0-9a-f]{8}-)([0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(key)
  )
    return;
  const endpoint = new URL("./reports/" + key, script.src);
  if (!["https:", "http:"].includes(endpoint.protocol)) return;
  const start = () => {
    try {
      mount(endpoint);
    } catch {
      /* Leave the host page usable. */
    }
  };
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start, { once: true });
}
try {
  init();
} catch {
  /* Malformed configuration disables the widget. */
}
