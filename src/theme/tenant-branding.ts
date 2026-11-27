import { BRANDING_STYLE_ID, cssRule, isSafeCssValue, setStyleElement, THEME_STYLE_ID } from "./style-element";

/**
 * Runtime tenant branding. The primary colour is a CSS variable, so a tenant
 * can have its own without a rebuild: components read `bg-primary`,
 * `text-primary-text` and friends, which resolve to `--fast-primary*`.
 *
 * Only `primary` is required. The hover, pressed, tint and text shades are
 * derived from it with `color-mix`, unless the tenant supplies them, and each
 * theme derives its own: in the light theme the text shades are mixed toward
 * black so they stay readable on white, in the dark theme toward white so they
 * stay readable on the dark surfaces, and the tints sink into the background.
 * `onPrimary` is the text colour used on the primary fill and defaults to the
 * foundation's dark text: a deep primary needs a light one.
 *
 * Besides the primary shades, the tokens mixed from them follow too: a selected
 * row (`selected`), a row's hover (`surface-hover`), the first chart colour and
 * the primary glows. The tones (success, warning, error, info ...) stay fixed.
 */
export interface TenantBranding {
  /** The brand colour: fills, rings, the active state. Any CSS colour. */
  primary: string;
  /** A primary fill under the pointer. Derived when left out. */
  primaryHover?: string | undefined;
  /** A pressed primary fill, a checked box, the focus ring in the light theme. Derived when left out. */
  primaryActive?: string | undefined;
  /** The light tint: tiles, chips, the active navigation item, a selected row (light theme). Derived when left out. */
  primaryLight?: string | undefined;
  /** The palest tint: an info card, an expanded table row; a selected row in the dark theme. Derived when left out. */
  primaryPale?: string | undefined;
  /** The primary as text and links, readable on the surface. Derived when left out. */
  primaryText?: string | undefined;
  /** Text and icons on the primary fill. The foundation's dark text when left out. */
  onPrimary?: string | undefined;
}

const mix = (percent: number, into: string): string =>
  `color-mix(in srgb, var(--fast-primary) ${String(percent)}%, ${into})`;

/** The variables a branding sets in the light theme, with how each is derived when the tenant does not give it. */
const lightShades = (branding: TenantBranding): Record<string, string> => ({
  "--fast-primary": branding.primary,
  "--fast-primary-hover": branding.primaryHover ?? mix(82, "#000"),
  "--fast-primary-active": branding.primaryActive ?? mix(68, "#000"),
  "--fast-primary-light": branding.primaryLight ?? mix(16, "#fff"),
  "--fast-primary-pale": branding.primaryPale ?? mix(8, "#fff"),
  "--fast-primary-text": branding.primaryText ?? mix(55, "#000"),
  "--fast-primary-text-hover": branding.primaryText ?? mix(48, "#000"),
  "--fast-primary-text-pressed": branding.primaryText ?? mix(40, "#000"),
  "--fast-primary-large": branding.primaryActive ?? mix(68, "#000"),
  "--fast-focus": branding.primaryActive ?? mix(68, "#000"),
  ...(branding.onPrimary ? { "--fast-on-primary": branding.onPrimary } : {}),
});

/** The same variables in the dark theme: lighter text and focus, tints that sink into the dark background. */
const darkShades = (branding: TenantBranding): Record<string, string> => ({
  "--fast-primary": branding.primary,
  "--fast-primary-hover": branding.primaryHover ?? mix(88, "#fff"),
  "--fast-primary-active": branding.primaryActive ?? mix(88, "#000"),
  "--fast-primary-light": branding.primaryLight ?? mix(24, "#000"),
  "--fast-primary-pale": branding.primaryPale ?? mix(18, "#000"),
  "--fast-primary-text": branding.primaryText ?? mix(60, "#fff"),
  "--fast-primary-text-hover": branding.primaryText ?? mix(50, "#fff"),
  "--fast-primary-text-pressed": branding.primaryText ?? mix(40, "#fff"),
  "--fast-primary-large": branding.primaryText ?? mix(60, "#fff"),
  "--fast-focus": branding.primaryText ?? mix(60, "#fff"),
  ...(branding.onPrimary ? { "--fast-on-primary": branding.onPrimary } : {}),
});

/**
 * Whether there is a `CSS.supports` to ask. A server has no `CSS` (read through `globalThis`, as a bare `CSS` would
 * throw there), and a page can have a partial one (a polyfill of `CSS.escape` alone), so the check is for the
 * function itself.
 */
const canCheckColour = (): boolean =>
  typeof (globalThis.CSS as Partial<typeof CSS> | null | undefined)?.supports === "function";

/** A colour as the tenant gave it: a string that cannot leave its declaration and, in a browser, is a colour. */
const isSafeColour = (value: unknown): boolean =>
  typeof value === "string" && isSafeCssValue(value) && (!canCheckColour() || CSS.supports("color", value));

/**
 * Whether the branding is usable: `primary` is a colour, and every other field is a colour or left out. The
 * values are written into a stylesheet and often arrive as data (a tenant's JSON), so anything else (an
 * array, a number, null, a value that could close the rule) leaves the branding out altogether. The
 * structural check holds anywhere; `CSS.supports` adds the colour check where there is a browser to ask, so
 * the check also runs on a server, which has no `CSS`, or beside a partial `CSS` polyfill.
 */
const isValidBranding = (branding: TenantBranding): boolean =>
  typeof branding === "object" &&
  branding !== null &&
  isSafeColour(branding.primary) &&
  Object.values(branding).every((value) => value === undefined || isSafeColour(value));

/**
 * The stylesheet text for a branding: two rules, one per theme. The doubled `:root:root` outranks the
 * stylesheet's own `:root` rules wherever either is loaded. `null` for a branding with a colour that is
 * not valid CSS.
 */
export const brandingToCss = (branding: TenantBranding): string | null =>
  isValidBranding(branding)
    ? [
        cssRule(":root:root", lightShades(branding)),
        cssRule(':root:root[data-theme="dark"]', darkShades(branding)),
      ].join("\n")
    : null;

/**
 * Applies a tenant's branding to the page, or restores the default teal when given
 * `null`. The shades are two rules in one <style> element, one per theme. A branding with a
 * colour that is not valid CSS is ignored. `nonce` is the page's Content-Security-Policy nonce,
 * put on the <style> element so a policy that allows inline styles only by nonce lets it apply.
 * The element goes before the theme's (`applyTheme`), so where both set a token the theme's value
 * applies, in the dark theme too.
 */
export const applyTenantBranding = (
  branding: TenantBranding | null,
  doc: Document = document,
  nonce?: string,
): void => {
  setStyleElement(doc, BRANDING_STYLE_ID, branding ? brandingToCss(branding) : null, nonce, THEME_STYLE_ID);
};
