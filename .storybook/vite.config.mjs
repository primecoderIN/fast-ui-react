// The Vite config Storybook and the story tests build with. It is separate from the package's own
// vite.config.mjs (a library build) and compiles the stories as an app would: Tailwind, the React Compiler,
// and `@/design-system` (and `@/design-system/forms`) resolving to the package's source entries, so the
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
    ],
  },
});
