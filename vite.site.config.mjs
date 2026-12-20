// Builds the static landing page (site/) to site-dist/ for GitHub Pages.
// `npm run dev:site` serves it locally; `npm run build:pages` also places Storybook at site-dist/storybook/.
import path from "node:path";
import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";

const source = (file) => path.resolve(import.meta.dirname, "src", file);

export default defineConfig({
  root: path.resolve(import.meta.dirname, "site"),
  base: "./",
  plugins: [tailwindcss(), react(), babel({ presets: [reactCompilerPreset()] })],
  resolve: {
    alias: [
      { find: /^@\/design-system$/, replacement: source("index.ts") },
      { find: /^@\/design-system\/forms$/, replacement: source("forms.ts") },
      { find: /^@\/design-system\/charts$/, replacement: source("charts.ts") },
      { find: /^@\/design-system\/editor$/, replacement: source("editor.ts") },
      { find: /^@\/design-system\/editor-forms$/, replacement: source("editor-forms.ts") },
      { find: /^@\/design-system\/hooks$/, replacement: source("hooks.ts") },
    ],
  },
  build: {
    outDir: path.resolve(import.meta.dirname, "site-dist"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, "site/index.html"),
        playground: path.resolve(import.meta.dirname, "site/playground/index.html"),
      },
    },
  },
});
