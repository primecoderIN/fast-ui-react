// The theming logic, without a browser: what `createTheme` writes, what it refuses, and that the token names
// it accepts are exactly the ones `tokens.css` declares.
import { describe, expect, it } from "vitest";
import tokensCss from "../../src/styles/tokens.css?raw";
import { createTheme, type TokenValues } from "../../src/theme/create-theme";
import { isSafeCssValue } from "../../src/theme/style-element";
import { brandingToCss } from "../../src/theme/tenant-branding";
import { TOKEN_NAMES } from "../../src/theme/token-names";

describe("TOKEN_NAMES", () => {
  it("matches the tokens tokens.css declares (run `npm run tokens` after changing tokens.css)", () => {
    const declared = [...new Set([...tokensCss.matchAll(/^\s*--fast-([a-z0-9-]+)\s*:/gm)].map((match) => match[1]))].sort();
    expect([...TOKEN_NAMES]).toEqual(declared);
  });
});

describe("createTheme", () => {
  it("writes one rule per group, each with its own selector", () => {
    const theme = createTheme({
      tokens: { "font-family": "Georgia, serif" },
      light: { surface: "#fff" },
      dark: { surface: "#000" },
    });
    expect(theme.ignored).toEqual([]);
    expect(theme.css).toBe(
      [
        ":root:root:root {\n  --fast-font-family: Georgia, serif;\n}",
        ':root:root:not([data-theme="dark"]) {\n  --fast-surface: #fff;\n}',
        ':root:root[data-theme="dark"] {\n  --fast-surface: #000;\n}',
      ].join("\n"),
    );
  });

  it("takes the radius, shadow and type-scale tokens, so a tenant can change more than colour", () => {
    const theme = createTheme({
      tokens: { "radius-md": "2px", "shadow-card": "none", "text-body": "15px", "text-body-line-height": "1.6" },
    });
    expect(theme.ignored).toEqual([]);
    expect(theme.css).toContain("--fast-radius-md: 2px;");
    expect(theme.css).toContain("--fast-shadow-card: none;");
    expect(theme.css).toContain("--fast-text-body: 15px;");
    expect(theme.css).toContain("--fast-text-body-line-height: 1.6;");
  });

  it("puts the branding first, so the token groups after it win where both set a token", () => {
    const theme = createTheme({ branding: { primary: "#0b5fff" }, tokens: { primary: "#111111" } });
    expect(theme.css.indexOf("--fast-primary: #0b5fff")).toBeLessThan(theme.css.indexOf("--fast-primary: #111111"));
  });

  it("trims values and skips a token given as undefined without listing it", () => {
    const theme = createTheme({ light: { surface: "  #fff  ", canvas: undefined } });
    expect(theme.css).toContain("--fast-surface: #fff;");
    expect(theme.css).not.toContain("canvas");
    expect(theme.ignored).toEqual([]);
  });

  it("leaves out unknown names and unsafe values, lists them by group, and keeps the rest", () => {
    const theme = createTheme({
      tokens: { surfce: "red", fg: "red; } body { display: none" } as TokenValues,
      light: { canvas: "url(https://example.test/x)", surface: "#fafafa" },
      dark: { surface: "</style><script>alert(1)</script>" },
    });
    expect(theme.ignored).toEqual(["tokens.surfce", "tokens.fg", "light.canvas", "dark.surface"]);
    expect(theme.css).toBe(':root:root:not([data-theme="dark"]) {\n  --fast-surface: #fafafa;\n}');
  });

  it("leaves out a value that is not a string (data that arrives at run time)", () => {
    const theme = createTheme({ tokens: { surface: 42 } as unknown as TokenValues });
    expect(theme.ignored).toEqual(["tokens.surface"]);
    expect(theme.css).toBe("");
  });

  it("leaves out a branding with an unsafe colour", () => {
    const theme = createTheme({ branding: { primary: "teal; } body { display: none" } });
    expect(theme.ignored).toEqual(["branding"]);
    expect(theme.css).toBe("");
  });

  it("returns an empty, frozen theme for an empty definition", () => {
    const theme = createTheme({});
    expect(theme).toEqual({ css: "", ignored: [] });
    expect(Object.isFrozen(theme)).toBe(true);
    expect(Object.isFrozen(theme.ignored)).toBe(true);
  });
});

describe("brandingToCss", () => {
  it("writes a light and a dark rule; without a browser only the structural check runs", () => {
    const css = brandingToCss({ primary: "rebeccapurple", onPrimary: "white" });
    expect(css).toContain(":root:root {");
    expect(css).toContain(':root:root[data-theme="dark"] {');
    expect(css).toContain("--fast-primary: rebeccapurple;");
    expect(css).toContain("--fast-on-primary: white;");
  });

  it("refuses a colour that would close its rule", () => {
    expect(brandingToCss({ primary: "teal; } body { display: none" })).toBeNull();
  });
});

describe("isSafeCssValue", () => {
  it.each(["#fff", "rgb(0 0 0 / 50%)", '"Inter", sans-serif', "color-mix(in srgb, red 40%, white)", "calc(100% - 2px)", "76px"])(
    "accepts %s",
    (value) => {
      expect(isSafeCssValue(value)).toBe(true);
    },
  );

  it.each(["", "   ", "red; color: blue", "red }", "{", "a /* b", "b */", "url(x.png)", "</style>", "a\\62 c", "@import 'x'", "red\nblue"])(
    "refuses %j",
    (value) => {
      expect(isSafeCssValue(value)).toBe(false);
    },
  );
});
