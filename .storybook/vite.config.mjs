// The Vite config Storybook and the story tests build with. It is separate from the package's own
// vite.config.mjs (a library build) and compiles the stories as an app would: Tailwind, the React Compiler,
// and `@/design-system` (and its `/forms`, `/charts`, `/editor` and `/editor-forms` entries) resolving to the package's source entries, so the
// stories import the public API.
import path from "node:path";
import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";

const source = (file) => path.resolve(import.meta.dirname, "..", "src", file);

export default defineConfig({
  plugins: [tailwindcss(), react(), babel({ presets: [reactCompilerPreset()] })],
  resolve: {
    // Exact matches, so `@/design-system/forms` is not read as a path under `@/design-system`.
    alias: [
      { find: /^@\/design-system$/, replacement: source("index.ts") },
      { find: /^@\/design-system\/forms$/, replacement: source("forms.ts") },
      { find: /^@\/design-system\/charts$/, replacement: source("charts.ts") },
      { find: /^@\/design-system\/editor$/, replacement: source("editor.ts") },
      { find: /^@\/design-system\/editor-forms$/, replacement: source("editor-forms.ts") },
      { find: /^@\/design-system\/hooks$/, replacement: source("hooks.ts") },
    ],
  },
  // Packages only some stories import. Declared here so Vite prepares them before the stories load: found
  // mid-run, it re-optimises and reloads the page, which drops a test run's browser connection.
  optimizeDeps: {
    include: ["@base-ui/react/checkbox-group", "recharts", "uqr", "@tiptap/react", "@tiptap/starter-kit"],
  },
});
