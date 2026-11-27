import { createRoot } from "react-dom/client";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Button, DesignSystemProvider, Tag, createTheme, type TokenValues } from "@/design-system";

/** Something that draws in the primary colour, on the `surface` token, in the theme's font. */
const Sample = () => (
  <div className="flex max-w-170 flex-wrap items-center gap-3 rounded-lg bg-surface p-4 text-fg">
    <Button variant="primary">Primary</Button>
    <Button variant="outline">Outline</Button>
    <Tag tone="brand">12 projects</Tag>
    <span className="text-body-sm">Set in the theme's font.</span>
  </div>
);

const readToken = (name: string): string => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** A theme made once, outside any component, and passed to the provider's `theme`. */
const theme = createTheme({
  branding: { primary: "#0b5fff", onPrimary: "#fff" },
  tokens: { "font-family": "Georgia, serif" },
  light: { surface: "#f8fafc" },
  dark: { surface: "#0b1220" },
});

/** The operating system's colour scheme, stood in for: `window.matchMedia` answers its dark query from it. */
const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";
const stubSystemScheme = (initiallyDark: boolean) => {
  const original = window.matchMedia.bind(window);
  const listeners = new Set<() => void>();
  let isDark = initiallyDark;
  const darkQuery = {
    media: DARK_SCHEME_QUERY,
    get matches() {
      return isDark;
    },
    addEventListener: (_type: string, listener: () => void) => {
      listeners.add(listener);
    },
    removeEventListener: (_type: string, listener: () => void) => {
      listeners.delete(listener);
    },
  };
  window.matchMedia = (query: string) =>
    query === DARK_SCHEME_QUERY ? (darkQuery as unknown as MediaQueryList) : original(query);
  return {
    setDark: (value: boolean) => {
      isDark = value;
      listeners.forEach((listener) => {
        listener();
      });
    },
    restore: () => {
      window.matchMedia = original;
    },
  };
};
let systemScheme: ReturnType<typeof stubSystemScheme> | undefined;

// The Theme toolbar switch and `parameters.designTheme` / `parameters.nonce` drive the provider in these
// stories; an app passes `themeMode`, `theme` and `nonce` to its own provider.
const meta = {
  title: "Foundations/Theming",
  render: () => <Sample />,
  parameters: {
    docs: {
      description: {
        component: [
          "`DesignSystemProvider` sets the theme and takes a **theme**: the primary colour and any design token.",
          "Make it once with `createTheme`, outside the component, and pass it to the provider's `theme`.",
          "",
          "```tsx",
          "const theme = createTheme({",
          '  branding: { primary: "#0b5fff", onPrimary: "#fff" }, // the primary colour and its shades',
          '  tokens: { "font-family": "Georgia, serif" },          // both themes',
          '  light: { surface: "#f8fafc" },                        // the light theme only',
          '  dark: { surface: "#0b1220" },                         // the dark theme only',
          "});",
          "",
          '<DesignSystemProvider themeMode="system" direction="ltr" theme={theme} nonce={nonce}>',
          "```",
          "",
          "Token names are the `--fast-*` variables without the prefix (the Colors page shows the colour ones), and",
          "the editor completes them.",
          "A name that is not a token, or a value that could leave its declaration, is left out and listed in",
          "`theme.ignored`. Colours, the font, radii, shadows and the type scale are all tokens.",
          "`themeMode` is `light`, `dark` or `system`, which follows the operating system's setting.",
          "`nonce` is the page's Content-Security-Policy nonce: it goes on every `<style>` the design system adds.",
        ].join("\n"),
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The theme's tokens apply in the light theme: the primary colour, the font, and the light `surface`. */
export const Light: Story = {
  parameters: { designTheme: theme },
  globals: { theme: "light" },
  play: async () => {
    await expect(readToken("--fast-primary")).toBe("#0b5fff");
    await expect(readToken("--fast-font-family")).toBe("Georgia, serif");
    await expect(readToken("--fast-surface")).toBe("#f8fafc");
    await expect(document.getElementById("fast-theme")).not.toBeNull();
  },
};

/** In the dark theme the `dark` tokens apply and the light ones do not leak; `tokens` still applies. */
export const Dark: Story = {
  tags: ["!autodocs"],
  parameters: { designTheme: theme },
  globals: { theme: "dark" },
  play: async () => {
    await waitFor(() => expect(readToken("--fast-surface")).toBe("#0b1220"));
    await expect(readToken("--fast-font-family")).toBe("Georgia, serif");
    await expect(readToken("--fast-primary")).toBe("#0b5fff");
  },
};

// `surfce` is a typo (the editor flags it; the cast stands in for data that arrives at run time), and the
// `fg` value would close its rule and start another.
const rejectedTheme = createTheme({ tokens: { fg: "teal; } body { display: none", surfce: "red" } as TokenValues });

/** A name that is not a token, and a value that would close its rule, are left out; the page is untouched. */
export const IgnoredEntries: Story = {
  tags: ["!autodocs"],
  parameters: { designTheme: rejectedTheme },
  play: async () => {
    await expect(rejectedTheme.ignored).toEqual(["tokens.fg", "tokens.surfce"]);
    await expect(rejectedTheme.css).toBe("");
    await expect(document.getElementById("fast-theme")).toBeNull();
    await expect(document.body).toBeVisible();
  },
};

/** `themeMode="system"` applies the operating system's setting, and follows it when it changes. */
export const FollowsTheSystem: Story = {
  tags: ["!autodocs"],
  globals: { theme: "system" },
  beforeEach: () => {
    systemScheme = stubSystemScheme(true);
    return () => {
      systemScheme?.restore();
      systemScheme = undefined;
    };
  },
  play: async () => {
    await waitFor(() => expect(document.documentElement.dataset["theme"]).toBe("dark"));
    systemScheme?.setDark(false);
    await waitFor(() => expect(document.documentElement.dataset["theme"]).toBe("light"));
    systemScheme?.setDark(true);
    await waitFor(() => expect(document.documentElement.dataset["theme"]).toBe("dark"));
  },
};

/** Where the theme and the `branding` prop both set the primary colour, the theme's value applies. */
export const ThemeBeatsBranding: Story = {
  tags: ["!autodocs"],
  parameters: {
    branding: { primary: "rebeccapurple", onPrimary: "white" },
    designTheme: createTheme({ tokens: { primary: "#0b5fff", "on-primary": "#fff" } }),
  },
  play: async () => {
    await expect(readToken("--fast-primary")).toBe("#0b5fff");
  },
};

/** The same in the dark theme, where the branding's own dark rule is as specific as the theme's. */
export const ThemeBeatsBrandingDark: Story = {
  ...ThemeBeatsBranding,
  globals: { theme: "dark" },
  play: async () => {
    await waitFor(() => expect(document.documentElement.dataset["theme"]).toBe("dark"));
    await expect(readToken("--fast-primary")).toBe("#0b5fff");
  },
};

/** The nonce goes on every `<style>` the provider adds: the theme's and the branding's. */
export const Nonce: Story = {
  tags: ["!autodocs"],
  parameters: { designTheme: theme, branding: { primary: "rebeccapurple" }, nonce: "abc123" },
  play: async () => {
    const themeStyle = document.getElementById("fast-theme") as HTMLStyleElement | null;
    const brandingStyle = document.getElementById("fast-tenant-branding") as HTMLStyleElement | null;
    await expect(themeStyle?.nonce).toBe("abc123");
    await expect(brandingStyle?.nonce).toBe("abc123");
  },
};

/** Without a nonce the elements carry none: a page with no policy needs nothing. */
export const NoNonce: Story = {
  tags: ["!autodocs"],
  parameters: { designTheme: theme },
  play: async () => {
    const themeStyle = document.getElementById("fast-theme") as HTMLStyleElement | null;
    await expect(themeStyle?.nonce).toBe("");
  },
};

/**
 * When a provider unmounts, <html> gets back the `dir` and `data-theme` it had before: here the story's own
 * provider's, after a second app (its own React root, so not nested) has set dark and right to left.
 */
export const RestoresThePageOnUnmount: Story = {
  tags: ["!autodocs"],
  globals: { theme: "light", direction: "ltr" },
  play: async ({ canvasElement }) => {
    const html = document.documentElement;
    await waitFor(() => expect(html.dataset["theme"]).toBe("light"));
    await expect(html.dir).toBe("ltr");

    const container = document.createElement("div");
    canvasElement.append(container);
    const secondApp = createRoot(container);
    secondApp.render(
      <DesignSystemProvider themeMode="dark" direction="rtl">
        <span>A second app</span>
      </DesignSystemProvider>,
    );
    await waitFor(() => expect(html.dataset["theme"]).toBe("dark"));
    await expect(html.dir).toBe("rtl");

    secondApp.unmount();
    container.remove();
    await waitFor(() => expect(html.dataset["theme"]).toBe("light"));
    await expect(html.dir).toBe("ltr");
  },
};
