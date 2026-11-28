// Builds the package's JavaScript: one ES module per source file under `dist/`, with `dist/index.js` the entry
// that re-exports them. The stylesheet (Tailwind CLI) and the type declarations (tsc) are separate steps of
// `npm run build`.
import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import packageJson from "./package.json" with { type: "json" };

// Everything the package depends on stays an import in the output: the consumer's bundler resolves it, so
// there is one copy of React and Base UI in the app. A package's subpaths (`@base-ui/react/field`,
// `react/compiler-runtime`) are external too.
const externalPackages = [...Object.keys(packageJson.dependencies), ...Object.keys(packageJson.peerDependencies)];
const isExternal = (id) => externalPackages.some((name) => id === name || id.startsWith(`${name}/`));

export default defineConfig({
  plugins: [
    react(),
    // React Compiler: the source has no useMemo / useCallback / memo, so the compiler must run here too.
    // The output imports `react/compiler-runtime`, which React 19 provides (hence the React 19 peer range).
    babel({ presets: [reactCompilerPreset()] }),
  ],
  build: {
    // Five entries: the package (`.`), the react-hook-form fields (`./forms`) and the charts (`./charts`), so only
    // an app that imports the fields needs react-hook-form, and only one that imports the charts needs recharts. The
    // editor (`./editor`, needs TipTap) and its form field (`./editor-forms`, needs TipTap and react-hook-form) are two
    // more, so an app that wants one does not have to install what the other needs.
    lib: {
      entry: {
        index: "src/index.ts",
        forms: "src/forms.ts",
        charts: "src/charts.ts",
        editor: "src/editor.ts",
        "editor-forms": "src/editor-forms.ts",
      },
      formats: ["es"],
    },
    // A library stays readable: the consumer's build minifies it with the rest of the app.
    minify: false,
    emptyOutDir: true,
    rolldownOptions: {
      external: isExternal,
      // One output module per source file, mirroring `src/` (dist/components/Button/Button.js, ...). The
      // consumer's bundler then takes only the modules an import reaches, so a `cn` or a `Button` costs what it
      // weighs; one flat file would keep every module-level call (forwardRef, createContext) of all of them.
      // Each file keeps its own `"use client"` too, so Next.js sees which modules are Client Components.
      output: { preserveModules: true, preserveModulesRoot: "src", entryFileNames: "[name].js" },
    },
  },
});
