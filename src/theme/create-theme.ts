import { cssRule, isSafeCssValue, setStyleElement } from "./style-element";
import { brandingToCss, type TenantBranding } from "./tenant-branding";
import { TOKEN_NAMES, type TokenName } from "./token-names";

/** The id of the <style> element that holds the theme. */
export const THEME_STYLE_ID = "fast-theme";

const KNOWN_TOKENS: ReadonlySet<string> = new Set(TOKEN_NAMES);

/**
 * Token values by name, without the `--fast-` prefix: `{ surface: "#fff", "font-family": "Georgia, serif" }`.
 * The names are the ones in `styles/tokens.css`, so the editor completes them and a typo does not compile.
 */
export type TokenValues = Partial<Record<TokenName, string>>;

/** The parts of a theme. Every part is optional. */
export interface ThemeDefinition {
  /** The primary colour and its shades: the object the provider's `branding` takes. */
  branding?: TenantBranding;
  /** Tokens set in both themes: the font, radii, the type scale, a colour that stays the same. */
  tokens?: TokenValues;
  /** Tokens set in the light theme only. */
  light?: TokenValues;
  /** Tokens set in the dark theme only. */
  dark?: TokenValues;
}

/** A theme made by `createTheme`, for the provider's `theme` prop. */
export interface Theme {
  /** The theme as stylesheet text: what the provider puts in a <style> element. */
  readonly css: string;
  /**
   * What `createTheme` left out, by where it was given: `"light.surfce"` (not a token), `"tokens.fg"` (not a
   * value that can sit in a declaration) or `"branding"` (a colour that is not valid CSS). Empty when all of
   * the definition was used.
   */
  readonly ignored: readonly string[];
}

type TokenGroup = "tokens" | "light" | "dark";

/**
 * Where each group applies. All three outrank the stylesheet's own `:root` and `:root[data-theme="dark"]`
 * rules wherever either is loaded, and the branding's rules (`:root:root`, `:root:root[data-theme="dark"]`).
 * They come in this order at one specificity, so `light` and `dark` beat `tokens`; `light` and `dark` exclude
 * each other, so a light token never reaches the dark theme.
 */
const SELECTORS: Readonly<Record<TokenGroup, string>> = {
  tokens: ":root:root:root",
  light: ':root:root:not([data-theme="dark"])',
  dark: ':root:root[data-theme="dark"]',
};

/** The CSS declarations for one group's values, with what was left out added to `ignored`. */
const toDeclarations = (
  group: TokenGroup,
  values: TokenValues | undefined,
  ignored: string[],
): Record<string, string> => {
  const declarations: Record<string, string> = {};
  for (const [name, value] of Object.entries(values ?? {})) {
    if (value === undefined) continue;
    if (!KNOWN_TOKENS.has(name) || typeof value !== "string" || !isSafeCssValue(value)) {
      ignored.push(`${group}.${name}`);
      continue;
    }
    declarations[`--fast-${name}`] = value.trim();
  }
  return declarations;
};

/**
 * Makes a theme: the primary colour (`branding`) and any of the design tokens, for both themes or for one.
 * Make it once, at module level, and pass it to `DesignSystemProvider`'s `theme`:
 *
 *     const theme = createTheme({
 *       branding: { primary: "#6d28d9", onPrimary: "#fff" },
 *       tokens: { "font-family": "Georgia, serif" },
 *       light: { surface: "#faf8ff" },
 *       dark: { surface: "#17122b" },
 *     });
 *
 * A name that is not a token, or a value that could leave its declaration (it holds `;`, a brace, a comment
 * or `url()`), is left out and listed in `ignored`; the rest of the theme still applies. Colours, the font,
 * radii (`radius-md`), shadows (`shadow-card`) and the type scale (`text-body`, `text-body-line-height`) are all
 * tokens.
 */
export const createTheme = (definition: ThemeDefinition): Theme => {
  const ignored: string[] = [];
  const parts: string[] = [];

  if (definition.branding) {
    const branding = brandingToCss(definition.branding);
    if (branding === null) ignored.push("branding");
    else parts.push(branding);
  }

  for (const group of ["tokens", "light", "dark"] as const) {
    const declarations = toDeclarations(group, definition[group], ignored);
    if (Object.keys(declarations).length > 0) parts.push(cssRule(SELECTORS[group], declarations));
  }

  return Object.freeze({ css: parts.join("\n"), ignored: Object.freeze(ignored) });
};

/**
 * Applies a theme to the page, or removes the one applied when given `null`. `nonce` is the page's
 * Content-Security-Policy nonce, put on the <style> element so a policy that allows inline styles only
 * by nonce lets it apply. The provider calls this for its `theme` prop.
 */
export const applyTheme = (theme: Theme | null, doc: Document = document, nonce?: string): void => {
  setStyleElement(doc, THEME_STYLE_ID, theme && theme.css !== "" ? theme.css : null, nonce);
};
