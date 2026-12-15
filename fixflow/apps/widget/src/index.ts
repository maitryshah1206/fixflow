// Phase 1 isolation scaffold. No collection or network access.
export function createSurface(host: HTMLElement) {
  return host.attachShadow({ mode: "closed" });
}
