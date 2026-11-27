/**
 * What every <style> element this package adds to the page shares: its id, the page's Content-Security-Policy
 * nonce, and a check that a value written into a stylesheet cannot leave its declaration.
 */

/**
 * The id of the <style> element that holds the theme (`createTheme`, the provider's `theme`). An app that
 * writes the theme into the server's HTML gives its element this id, so the provider updates that element
 * instead of adding a second.
 */
export const THEME_STYLE_ID = "fast-theme";

/**
 * The id of the <style> element that holds a tenant's branding (`applyTenantBranding`, the provider's
 * `branding`). It goes before the theme's element, so where both set a token the theme's value applies.
 */
export const BRANDING_STYLE_ID = "fast-tenant-branding";

/**
 * Puts `css` in the <style> element with `id`, or removes the element when `css` is null. The nonce goes on
 * the element before its text, so a policy that allows inline styles only by nonce lets it apply.
 *
 * An element that is already there is updated in place: it keeps its position, and when its text and nonce
 * are unchanged nothing happens, so applying the same theme again costs no style recalculation. A new element
 * goes before the element `beforeId` names, if that is there, so a later rule keeps winning a tie.
 */
export const setStyleElement = (
  doc: Document,
  id: string,
  css: string | null,
  nonce?: string,
  beforeId?: string,
): void => {
  const found = doc.getElementById(id);
  const existing = found?.tagName === "STYLE" ? (found as HTMLStyleElement) : null;
  if (css === null) {
    found?.remove();
    return;
  }
  if (existing) {
    const nonceChanged = existing.nonce !== (nonce ?? "");
    if (nonceChanged) existing.nonce = nonce ?? "";
    // Writing the text again makes the browser check the (new) nonce.
    if (nonceChanged || existing.textContent !== css) existing.textContent = css;
    return;
  }
  found?.remove();

  const style = doc.createElement("style");
  style.id = id;
  if (nonce) style.nonce = nonce;
  style.textContent = css;
  const before = beforeId ? doc.getElementById(beforeId) : null;
  if (before?.parentNode === doc.head) doc.head.insertBefore(style, before);
  else doc.head.append(style);
};

/** A CSS rule setting `declarations` under `selector`. */
export const cssRule = (selector: string, declarations: Readonly<Record<string, string>>): string =>
  `${selector} {\n${Object.entries(declarations)
    .map(([property, value]) => `  ${property}: ${value};`)
    .join("\n")}\n}`;

/**
 * Characters and functions a value must not hold to stay inside its declaration: `;` starts another one,
 * `{` and `}` open and close rules, `<` and `>` could end a <style> tag a server writes the text into, a
 * backslash is an escape, a line break (`\n`, `\r`, `\f`) or a comment would hide the rest, and `url()`,
 * `image()`, `image-set()`, `src()`, `@import` or `expression()` would load or run something.
 */
const UNSAFE_VALUE = /[;{}<>\\\r\n\f]|\/\*|\*\/|url\(|image\(|image-set\(|src\(|@import|expression\(/i;

const CLOSING: Readonly<Record<string, string>> = { "(": ")", "[": "]" };

/**
 * Whether every string in `value` is closed and every bracket matched by its own kind. An unclosed string or
 * bracket runs the value on into the next declaration and swallows it, as does a closing bracket with no
 * opening one. Inside a string, a quote of the other kind and a bracket are text, so the scan tracks whether
 * it is in a string rather than counting each character. (Backslashes are refused outright, so no escape can
 * hide a quote.)
 */
const isBalanced = (value: string): boolean => {
  let quote: string | null = null;
  const expected: string[] = [];
  for (const char of value) {
    if (quote !== null) {
      if (char === quote) quote = null;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === "(" || char === "[") {
      expected.push(CLOSING[char] ?? "");
    } else if ((char === ")" || char === "]") && expected.pop() !== char) {
      return false;
    }
  }
  return quote === null && expected.length === 0;
};

/** Whether `value` is a non-empty CSS value that cannot close its declaration or start another. */
export const isSafeCssValue = (value: string): boolean =>
  value.trim() !== "" && !UNSAFE_VALUE.test(value) && isBalanced(value);
