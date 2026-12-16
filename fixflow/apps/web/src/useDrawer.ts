import { useLayoutEffect, useState, useRef } from "react";
export function useDrawer() {
  const [open, set] = useState(false);
  const drawer = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const panel = drawer.current,
      opener = trigger.current;
    if (!panel) return;
    const wide = matchMedia("(min-width:921px)");
    const close = () => set(false);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.querySelector<HTMLButtonElement>("button.mobile")?.focus();
    function keyboard(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
      if (e.key !== "Tab" || !panel) return;
      const items = Array.from(
        panel.querySelectorAll<HTMLElement>("button:not(:disabled),a[href]"),
      ).filter((el) => el.getClientRects().length);
      // WebKit can skip links in its default Tab sequence. Keep all drawer
      // links reachable and wrap in either direction while the background is inert.
      if (!items.length || e.altKey || e.ctrlKey || e.metaKey) return;
      const index = items.findIndex((item) => item === document.activeElement);
      const next = index + (e.shiftKey ? -1 : 1);
      e.preventDefault();
      items[(next + items.length) % items.length].focus();
    }
    document.addEventListener("keydown", keyboard);
    wide.addEventListener("change", close);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", keyboard);
      wide.removeEventListener("change", close);
      if (!wide.matches) opener?.focus();
    };
  }, [open]);
  return { mobile: open, setMobile: set, drawer, trigger };
}
