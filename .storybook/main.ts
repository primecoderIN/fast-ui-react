// Storybook: the developer documentation of the design system in src/.
// `npm run storybook` serves it on :6006; `npm run build-storybook` writes a static site to storybook-static/.
import process from "node:process";
import type { StorybookConfig } from "@storybook/react-vite";

// Storybook's Vite builder keys each stories file by its path relative to the working directory. On Windows a
// lowercase drive letter there ("c:\...", which VS Code terminals use) turns that key into an absolute path, and
// no story loads ("importers[path] is not a function"). The same directory with an upper-case letter avoids it.
if (process.platform === "win32") {
  process.chdir(process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase()));
}

const config: StorybookConfig = {
  // The stories live apart from the components they document, in stories/: foundations, components and
  // patterns, the design system's own folders. They import the design system only through its public
  // entry, @/design-system.
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.tsx"],
  staticDirs: ["./public"],
  // docs: the Docs pages. a11y: axe checks of each story, in the Accessibility panel. vitest: runs every story as a
  // test in a real browser (its play function included) from the sidebar's test widget; see vitest.config.mjs.
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-vitest"],
  framework: {
    name: "@storybook/react-vite",
    options: { builder: { viteConfigPath: ".storybook/vite.config.mjs" } },
  },
  typescript: {
    // Reads props through the TypeScript checker, so a props table shows the real unions (a CVA variant's
    // values, `"small" | "medium" | "large"`) and props from types in other files. Props declared in
    // node_modules (the native attributes a component passes through) are left out.
    reactDocgen: "react-docgen-typescript",
  },
  viteFinal(viteConfig, { configType }) {
    if (configType === "PRODUCTION") {
      // Relative asset paths so the static Storybook works under a GitHub Pages subpath (/<repo>/) or at root.
      viteConfig.base = process.env["STORYBOOK_BASE"] ?? "./";
    }
    return viteConfig;
  },
};

export default config;
