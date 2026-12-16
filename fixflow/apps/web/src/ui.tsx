import { useState, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { Moon, Sun, Copy, Check } from "lucide-react";
export { Button } from "./components/ui/button";
import { Button } from "./components/ui/button";
export function Brand() {
  return (
    <Link to="/" className="brand">
      <img src="/logo.svg" width="34" alt="" />
      FixFlow
    </Link>
  );
}
function subscribeTheme(update: () => void) {
  window.addEventListener("fixflow-theme", update);
  return () => window.removeEventListener("fixflow-theme", update);
}
export function Theme() {
  const dark = useSyncExternalStore(subscribeTheme, () =>
    document.documentElement.classList.contains("dark"),
  );
  return (
    <button
      className="icon"
      aria-label="Toggle theme"
      aria-pressed={dark}
      onClick={() => {
        document.documentElement.classList.toggle("dark", !dark);
        try {
          localStorage.setItem("theme", dark ? "light" : "dark");
        } catch {
          /* Session-only theme */
        }
        window.dispatchEvent(new Event("fixflow-theme"));
      }}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}
export function Snippet({
  project = "DemoMart",
  widgetKey,
}: {
  project?: string;
  widgetKey?: string;
}) {
  const [state, set] = useState("Copy snippet");
  const code =
    '<script defer crossorigin="anonymous" referrerpolicy="no-referrer"\n  src="' +
    (import.meta.env.VITE_WIDGET_URL || "http://localhost:4000/widget.js") +
    '"\n  data-project-key="' +
    (widgetKey ?? "demo_" + project.toLowerCase().replace(" ", "_")) +
    '"></script>';
  return (
    <div className="code">
      <div className="row spread">
        <span>index.html</span>
        <Button
          variant="ghost"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              set("Copied");
            } catch {
              set("Select code to copy");
            }
            setTimeout(() => set("Copy snippet"), 2000);
          }}
        >
          {state === "Copied" ? <Check /> : <Copy />}
          {state}
        </Button>
      </div>
      <pre>{code}</pre>
      <small>
        {widgetKey
          ? "Use only on a website listed in allowed origins."
          : "Example only · Get a working snippet from your private project."}
      </small>
    </div>
  );
}
