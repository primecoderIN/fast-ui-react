import { cssRule, isSafeCssValue, setStyleElement } from "./style-element";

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
 */
export interface TenantBranding {
  primary: string;
  primaryHover?: string;
  primaryActive?: string;
  primaryLight?: string;
  primaryPale?: string;
  primaryText?: string;
  onPrimary?: string;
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

/** The id of the <style> element that holds the branding. */
export const BRANDING_STYLE_ID = "fast-tenant-branding";

/** A colour as the tenant gave it: a string that cannot leave its declaration and, in a browser, is a colour. */
const isSafeColour = (value: unknown): boolean =>
  typeof value === "string" && isSafeCssValue(value) && (typeof CSS === "undefined" || CSS.supports("color", value));

/**
 * Whether the branding is usable: `primary` is a colour, and every other field is a colour or left out. The
 * values are written into a stylesheet and often arrive as data (a tenant's JSON), so anything else (an
 * array, a number, null, a value that could close the rule) leaves the branding out altogether. The
 * structural check holds anywhere; `CSS.supports` adds the colour check where there is a browser to ask, so
 * the check also runs on a server, which has no `CSS`.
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
 */
export const applyTenantBranding = (
  branding: TenantBranding | null,
  doc: Document = document,
  nonce?: string,
): void => {
  setStyleElement(doc, BRANDING_STYLE_ID, branding ? brandingToCss(branding) : null, nonce);
};
