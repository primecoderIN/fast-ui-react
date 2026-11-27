/**
 * What every <style> element this package adds to the page shares: the page's Content-Security-Policy
 * nonce, and a check that a value written into a stylesheet cannot leave its declaration.
 */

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
 * `{` and `}` open and close rules, `<` could end a <style> tag a server writes the text into, a backslash
 * is an escape, a line break (`\n`, `\r`, `\f`) or a comment would hide the rest, and `url()`, `image-set()`,
 * `src()` or `@import` would load something.
 */
const UNSAFE_VALUE = /[;{}<>\\\r\n\f]|\/\*|\*\/|url\(|image-set\(|src\(|@import|expression\(/i;

/** An unclosed quote would run the string on into the next declaration and swallow it. */
const hasBalancedQuotes = (value: string): boolean =>
  (value.match(/"/g)?.length ?? 0) % 2 === 0 && (value.match(/'/g)?.length ?? 0) % 2 === 0;

/** Whether `value` is a non-empty CSS value that cannot close its declaration or start another. */
export const isSafeCssValue = (value: string): boolean =>
  value.trim() !== "" && !UNSAFE_VALUE.test(value) && hasBalancedQuotes(value);
