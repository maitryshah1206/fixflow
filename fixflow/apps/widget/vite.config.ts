import { defineConfig } from "vite";
export default defineConfig({
  build: {
    lib: {
      entry: "src/index.ts",
      name: "FixFlow",
      formats: ["iife"],
      fileName: () => "widget.js",
    },
  },
});
