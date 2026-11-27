// Vitest config for the package's tests. The unit tests run the pure logic in Node. The story tests make each
// story a test: it renders in a real Chromium (Vitest browser mode, driven by Playwright), its play function
// runs, and the accessibility addon checks the result. Every story runs three times: as authored (light, left to
// right), in the dark theme, and right to left, so the accessibility check covers each.
//
// `npm test` runs all of it; `npm run test:unit`, `test:stories` (as authored) and `test:a11y` (dark and right
// to left) run parts. Storybook's test widget runs the stories too; it and a terminal run share Vitest's browser
// port (23315) and dependency cache, so run one at a time.
//
// The story projects start from the Storybook Vite config, so stories compile as in Storybook (Tailwind, the
// React Compiler, the `@/design-system` alias), and keep the test tooling out of the package's library build.
import path from "node:path";
import { defineConfig, mergeConfig } from "vitest/config";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import storybookViteConfig from "./.storybook/vite.config.mjs";

/**
 * A project that runs every story. `globals` overrides the Storybook toolbar's starting values (`theme`,
 * `direction`) through `__STORY_GLOBALS__`, which .storybook/preview.tsx reads.
 */
const storyProject = (name, globals) => ({
  extends: true,
  plugins: [storybookTest({ configDir: path.join(import.meta.dirname, ".storybook") })],
  ...(globals ? { define: { __STORY_GLOBALS__: JSON.stringify(globals) } } : {}),
  test: {
    name,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: "chromium" }],
    },
  },
});

export default mergeConfig(
  storybookViteConfig,
  defineConfig({
    test: {
      projects: [
        // The pure logic (theming, helpers) in plain Node: fast, no browser. `npm run test:unit`.
        {
          test: {
            name: "unit",
            include: ["tests/unit/**/*.test.ts"],
            environment: "node",
            // Vitest hands a test an empty string for a CSS import unless the file is processed; the token-name
            // test reads tokens.css (`?raw`) to check the generated names against it.
            css: { include: [/tokens\.css/] },
          },
        },
        storyProject("storybook"),
        storyProject("storybook-dark", { theme: "dark" }),
        storyProject("storybook-rtl", { direction: "rtl" }),
      ],
    },
  }),
);
