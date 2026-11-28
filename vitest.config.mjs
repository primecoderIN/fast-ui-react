// Vitest config for the package's tests. The unit tests run the pure logic in Node. The story tests make each
// story a test: it renders in a real Chromium (Vitest browser mode, driven by Playwright), its play function
// runs, and the accessibility addon checks the result. Every story runs three times: as authored (light, left to
// right), in the dark theme, and right to left, so the accessibility check covers each.
//
// `npm test` runs all of it; `npm run test:unit`, `test:stories` (as authored), `test:a11y` (dark and right
// to left) and `test:ssr` (every story rendered on a server, then hydrated in a browser) run parts. Storybook's test widget runs the stories too; it and a terminal run share Vitest's browser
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
        // Every story rendered to HTML in Node, as a server does (tests/ssr). `npm run test:ssr` runs it, then
        // `hydrate`, which needs the HTML it writes, so the two run one after the other, never in one `vitest` call.
        {
          extends: true,
          test: {
            name: "ssr",
            include: ["tests/ssr/server-render.test.tsx"],
            environment: "node",
            testTimeout: 120_000,
          },
        },
        // That HTML hydrated in Chromium; any mismatch fails. The browser's clock is 12 hours behind UTC and the
        // server render's 14 ahead, so output that depends on today's date cannot match by luck.
        {
          extends: true,
          test: {
            name: "hydrate",
            include: ["tests/ssr/hydrate.test.tsx"],
            testTimeout: 300_000,
            browser: {
              enabled: true,
              headless: true,
              provider: playwright({ contextOptions: { timezoneId: "Etc/GMT+12" } }),
              instances: [{ browser: "chromium" }],
            },
          },
        },
      ],
    },
  }),
);
