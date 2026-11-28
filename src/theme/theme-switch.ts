import type { ThemeMode, ThemePreference } from "../types/direction";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

/**
 * Sets `data-theme` on <html>, or removes it for `null`, with every CSS transition switched off for that one
 * style change.
 * Many components fade their colours on hover (`transition-colors`), and those transitions would
 * also run when the theme variables change: they would fade from the old theme's colours while the
 * rest of the page switches at once, which looks like a flicker. Reading a computed style makes the
 * browser apply the new theme while the override is in place; the override is removed a frame later.
 * The override carries the page's CSP `nonce`, so a policy that allows inline styles only by nonce lets it apply.
 */
const setThemeWithoutTransitions = (root: HTMLElement, theme: string | null, nonce: string | undefined): void => {
  const override = document.createElement("style");
  if (nonce) override.nonce = nonce;
  override.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.append(override);
  if (theme === null) root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
  window.getComputedStyle(root).getPropertyValue("color");
  requestAnimationFrame(() => {
    override.remove();
  });
};

const ignoreSkippedTransition = (): void => undefined;

/**
 * The `data-theme` asked for last, `null` for none (`restoreThemeAttribute` may ask for that, or for a value of
 * the app's own). A cross-fade in progress applies this one when it swaps the page.
 */
let requestedTheme: string | null = null;
/** True from the start of a cross-fade until it has swapped the page. */
let isFadePending = false;

/**
 * Applies a theme to the page. A change from one theme to the other cross-fades the whole page
 * (a View Transition, styled in global.css), so every part changes together. Without View
 * Transitions, or with reduced motion, the page switches in one frame.
 *
 * The page's `data-theme` changes only when a cross-fade swaps the page, a moment after it starts.
 * A change asked for meanwhile (light, dark, light in quick succession) is not compared with that
 * stale attribute: it is recorded, and the cross-fade already under way applies the latest one.
 *
 * `nonce` is the page's Content-Security-Policy nonce, put on the <style> element this adds for a moment.
 */
export const applyThemeMode = (themeMode: ThemeMode, nonce?: string): void => {
  const root = document.documentElement;
  requestedTheme = themeMode;
  if (isFadePending || root.dataset["theme"] === themeMode) return;

  const canFade =
    typeof document.startViewTransition === "function" &&
    !window.matchMedia(REDUCED_MOTION_QUERY).matches &&
    root.dataset["theme"] !== undefined;

  if (!canFade) {
    setThemeWithoutTransitions(root, themeMode, nonce);
    return;
  }
  isFadePending = true;
  const transition = document.startViewTransition(() => {
    isFadePending = false;
    setThemeWithoutTransitions(root, requestedTheme, nonce);
  });
  // A change asked for while this fade is still starting (the system switching twice, a quick toggle) skips
  // it, and a skipped transition's `ready` rejects with an AbortError. The newer change is applied, so there
  // is nothing to report: without this the rejection is an unhandled error in the page.
  transition.ready.catch(ignoreSkippedTransition);
};

/**
 * Puts the page's `data-theme` back to `theme`, the value it had before (`null`: no attribute), at once and
 * without a cross-fade. A cross-fade still under way applies it in place of the theme it was started for. The
 * provider calls this when it unmounts.
 */
export const restoreThemeAttribute = (theme: string | null, nonce?: string): void => {
  requestedTheme = theme;
  const root = document.documentElement;
  if (isFadePending || root.getAttribute("data-theme") === theme) return;
  setThemeWithoutTransitions(root, theme, nonce);
};

const stopFollowing = (): void => undefined;

/**
 * Applies a theme preference. A theme is applied as `applyThemeMode` does. `"system"` applies the
 * operating system's light or dark setting now and again whenever the setting changes. Returns a
 * function that stops following the system (it does nothing for a fixed theme).
 */
export const applyThemePreference = (preference: ThemePreference, nonce?: string): (() => void) => {
  if (preference !== "system") {
    applyThemeMode(preference, nonce);
    return stopFollowing;
  }

  const query = window.matchMedia(DARK_SCHEME_QUERY);
  const follow = (): void => {
    applyThemeMode(query.matches ? "dark" : "light", nonce);
  };
  follow();
  query.addEventListener("change", follow);
  return () => {
    query.removeEventListener("change", follow);
  };
};
