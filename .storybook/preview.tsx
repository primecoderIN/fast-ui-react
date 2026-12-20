import type { Preview } from "@storybook/react-vite";
import { Controls, Description, Primary, Stories, Subtitle, Title } from "@storybook/addon-docs/blocks";
import { configure } from "storybook/test";
import { DesignSystemProvider, type TenantBranding, type Theme, type ToastLabels } from "@/design-system";
import "./preview.css";

// Play functions wait up to 3 seconds (the default is 1) for an element to appear, change or go. Popups fade
// in and out, and with every story running at once in the test run, one second is sometimes not enough.
configure({ asyncUtilTimeout: 3000 });

// The story tests run every story three times: as authored (light, left to right), in the dark theme, and right
// to left. vitest.config.mjs defines `__STORY_GLOBALS__` for the last two, so each story's play function and
// accessibility check run in each; a story that sets its own `globals` keeps them. Storybook itself leaves it
// undefined.
declare const __STORY_GLOBALS__: { theme?: string; direction?: string } | undefined;
const testGlobals = typeof __STORY_GLOBALS__ === "undefined" ? {} : __STORY_GLOBALS__;

/**
 * Every story renders inside the DesignSystemProvider, so it gets the same theme, text direction,
 * tooltip delay and toaster as in an app. The toolbar's Theme and Direction switches drive the provider,
 * which sets `data-theme` and `dir` on <html>.
 */
const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Colour theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
          { value: "system", title: "System", icon: "browser" },
        ],
        dynamicTitle: true,
      },
    },
    direction: {
      description: "Text direction",
      toolbar: {
        title: "Direction",
        icon: "transfer",
        items: [
          { value: "ltr", title: "Left to right" },
          { value: "rtl", title: "Right to left" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "light",
    direction: "ltr",
    backgrounds: { value: "canvas" },
    ...testGlobals,
  },
  argTypesEnhancers: [
    // A prop that takes React content (a ReactNode, an icon, a trigger element) gets no control: an object
    // control would print the element's internals. Plain text passed to one (a button label) stays editable.
    (context) =>
      Object.fromEntries(
        Object.entries(context.argTypes).map(([name, argType]) => {
          const isContent = /^React(Node|Element)/.test(argType.table?.type?.summary ?? "");
          const isText = typeof context.initialArgs[name] === "string";
          return [name, isContent && !isText ? { ...argType, control: false as const } : argType];
        }),
      ),
  ],
  decorators: [
    // A story can set `parameters.branding` (a tenant's primary colour), `parameters.designTheme` (a theme made
    // with `createTheme`), `parameters.nonce` (a Content-Security-Policy nonce) or `parameters.toastLabels`
    // (the toaster's words in another language); the provider takes them as an app's does.
    (Story, { globals, parameters }) => {
      const themeMode = globals["theme"];
      return (
        <DesignSystemProvider
          themeMode={themeMode === "dark" || themeMode === "system" ? themeMode : "light"}
          direction={globals["direction"] === "rtl" ? "rtl" : "ltr"}
          branding={(parameters["branding"] as TenantBranding | undefined) ?? null}
          theme={(parameters["designTheme"] as Theme | undefined) ?? null}
          {...(typeof parameters["nonce"] === "string" ? { nonce: parameters["nonce"] } : {})}
          {...(parameters["toastLabels"] ? { toastLabels: parameters["toastLabels"] as ToastLabels } : {})}
        >
          <Story />
        </DesignSystemProvider>
      );
    },
  ],
  parameters: {
    layout: "padded",
    options: {
      // The guides read in the order a newcomer needs them: install, theme, build, then the reference pages.
      storySort: {
        order: [
          "Introduction",
          "Guides",
          [
            "Getting started",
            "Next.js",
            "Theme, branding and tokens",
            "Prop conventions",
            "Styling and customization",
            "Icons",
            "TypeScript",
            "Forms",
            "Dates, files and data",
            "Charts",
            "Advanced components",
            "Hooks",
            "Layout and navigation",
            "Internationalization",
            "Accessibility",
            "Browser support",
            "Architecture",
            "Troubleshooting and FAQ",
            "AI coding assistants",
            "Releasing",
          ],
          "Foundations",
          "Components",
          "Patterns",
          "Hooks",
          "Testing",
        ],
      },
    },
    // The backgrounds are tokens, so they follow the Theme switch.
    backgrounds: {
      options: {
        canvas: { name: "Page area", value: "var(--fast-canvas)" },
        surface: { name: "Surface", value: "var(--fast-surface)" },
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      // A Docs page: the description, the first story with its props table, then the other stories. The first
      // story is not repeated under "Stories", as Storybook's own page does.
      page: () => (
        <>
          <Title />
          <Subtitle />
          <Description />
          <Primary />
          <Controls />
          <Stories includePrimary={false} />
        </>
      ),
      source: {
        // A form field's react-hook-form `control` is a large object; a code snippet shows it as the
        // variable a form passes, `control={control}`.
        transform: (code: string) => code.replace(/^(\s*)control=\{\{[\s\S]*?\n\1\}\}/gm, "$1control={control}"),
      },
    },
    // The accessibility addon checks every story with axe. "error" fails the story's test on a violation; "todo"
    // only lists it in the Accessibility panel; "off" skips the check. A story that sets "todo" says why.
    a11y: { test: "error" },
  },
  // A Docs page for every component: its description, a props table with controls, and every story.
  tags: ["autodocs"],
};

export default preview;
