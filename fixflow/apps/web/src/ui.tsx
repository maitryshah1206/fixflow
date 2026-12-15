import { useState } from "react";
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
export function Theme() {
  const [dark, set] = useState(
    document.documentElement.classList.contains("dark"),
  );
  return (
    <button
      className="icon"
      aria-label="Toggle theme"
      onClick={() => {
        document.documentElement.classList.toggle("dark", !dark);
        localStorage.setItem("theme", dark ? "light" : "dark");
        set(!dark);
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
    '<script src="http://localhost:4000/widget.js"\n  data-project-key="' +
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
      <small>Example only · Widget delivery is planned for Phase 3.</small>
    </div>
  );
}
