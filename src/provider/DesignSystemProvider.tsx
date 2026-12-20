"use client";

import { useContext, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { CSPProvider } from "@base-ui/react/csp-provider";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { Toast } from "@base-ui/react/toast";
import { Tooltip } from "@base-ui/react/tooltip";
import { AppToaster } from "../components/Toast/AppToaster";
import {
  appToastManager,
  ENGLISH_TOAST_LABELS,
  setToasterReady,
  TOAST_LIMIT,
  TOAST_TIMEOUT_MS,
  type ToastIntent,
  type ToastLabels,
} from "../components/Toast/toast-manager";
import type { Theme } from "../theme/create-theme";
import { BRANDING_STYLE_ID, setStyleElement, THEME_STYLE_ID } from "../theme/style-element";
import { DesignSystemContext } from "./design-system-context";
import { NonceContext } from "./nonce";
import { brandingToCss, type TenantBranding } from "../theme/tenant-branding";
import { applyThemePreference, restoreThemeAttribute } from "../theme/theme-switch";
import type { TextDirection, ThemePreference } from "../types/direction";

/** The toasts' words: any of them, the rest in English. */
export interface ToastLabelsInput {
  /** A toast's title by its intent (success, error ...), e.g. `{ error: "Erreur" }`. */
  titles?: Partial<Record<ToastIntent, string>> | undefined;
  /** The accessible name of a toast's dismiss button. */
  dismiss?: string | undefined;
  /** The accessible name of the region that holds the toasts. */
  region?: string | undefined;
}

export interface DesignSystemProviderProps {
  /** `"light"` or `"dark"`, or `"system"` to follow the operating system's setting, and change with it. */
  themeMode: ThemePreference;
  /** The text direction, `"ltr"` or `"rtl"`: the `dir` on <html>, and the way Base UI's keys and popups run. */
  direction: TextDirection;
  /** A tenant's own primary colour. Omit for the default teal. */
  branding?: TenantBranding | null | undefined;
  /** A theme made with `createTheme`: the primary colour and any other tokens. */
  theme?: Theme | null | undefined;
  /** The toasts' titles and dismiss label, in the user's language. Any left out are in English. */
  toastLabels?: ToastLabelsInput | undefined;
  /**
   * The page's Content-Security-Policy nonce. It goes on every <style> and <script> tag the design system
   * adds: Base UI's own (a ScrollArea's scrollbar style, a Select aligned with its trigger) and the provider's
   * (the theme, the branding, the instant theme switch). Omit where no policy applies.
   */
  nonce?: string | undefined;
  /** The app. */
  children: ReactNode;
}

const toastLabelsOf = (input: ToastLabelsInput | undefined): ToastLabels => ({
  titles: { ...ENGLISH_TOAST_LABELS.titles, ...input?.titles },
  dismiss: input?.dismiss ?? ENGLISH_TOAST_LABELS.dismiss,
  region: input?.region ?? ENGLISH_TOAST_LABELS.region,
});

/**
 * Applies the theme, text direction and tenant branding, and hosts the app
 * toaster and the shared tooltip delay.
 *
 * The theme is `data-theme` and the direction is `dir`, both on <html>: the CSS
 * variables switch on the first, logical utilities and the font on the second.
 * They go on the root, not a wrapper element, because Base UI portals (menus,
 * dialogs, tooltips, toasts) render into <body> and would otherwise sit outside
 * a wrapper's theme. DirectionProvider only tells Base UI's own behaviour (arrow
 * keys, popup placement) which way the text runs; it does not touch the DOM.
 * CSPProvider gives Base UI's own inline tags the page's nonce, and the provider puts it on
 * the <style> elements it adds itself, so a strict policy allows them all.
 *
 * One provider per page: what it sets lives on <html>. A provider inside another only tells Base UI's
 * behaviour its `direction` (put the same `dir` on that part of the page yourself); the outer one keeps the
 * theme, the branding and the toaster, so the two cannot undo each other. When the provider unmounts, <html>
 * gets back the `dir` and `data-theme` it had before (none, or the server's), and the theme's and branding's
 * <style> elements go.
 */
export const DesignSystemProvider = ({
  themeMode,
  direction,
  branding = null,
  theme = null,
  toastLabels,
  nonce,
  children,
}: DesignSystemProviderProps) => {
  const outerContext = useContext(DesignSystemContext);
  const isNested = outerContext.insideProvider;
  // The stylesheet text, so the effects below run when the styles change, not whenever a new object with the
  // same values is passed (an inline `branding={{ primary }}` or `createTheme(...)`).
  const brandingCss = branding ? brandingToCss(branding) : null;
  const themeCss = theme && theme.css !== "" ? theme.css : null;
  // The latest nonce, for the unmount below, which runs once and must not restart when the nonce changes.
  const latestNonce = useRef(nonce);

  useLayoutEffect(() => {
    latestNonce.current = nonce;
  }, [nonce]);

  // What <html> had before this provider, read before the effects below change it and put back on unmount. Only
  // on unmount: a change of theme or direction while mounted goes from one value to the next (a theme cross-fades).
  useLayoutEffect(() => {
    if (isNested) return;
    const root = document.documentElement;
    const previousDir = root.getAttribute("dir");
    const previousTheme = root.getAttribute("data-theme");
    return () => {
      if (previousDir === null) root.removeAttribute("dir");
      else root.setAttribute("dir", previousDir);
      restoreThemeAttribute(previousTheme, latestNonce.current);
    };
  }, [isNested]);

  // `"system"` follows the operating system; the cleanup stops following it.
  useLayoutEffect(() => (isNested ? undefined : applyThemePreference(themeMode, nonce)), [isNested, themeMode, nonce]);

  useLayoutEffect(() => {
    if (!isNested) document.documentElement.dir = direction;
  }, [isNested, direction]);

  // The branding's <style> stays before the theme's, so where both set a token the theme's value applies.
  useLayoutEffect(() => {
    if (isNested) return;
    setStyleElement(document, BRANDING_STYLE_ID, brandingCss, nonce, THEME_STYLE_ID);
    setStyleElement(document, THEME_STYLE_ID, themeCss, nonce);
  }, [isNested, brandingCss, themeCss, nonce]);

  useLayoutEffect(
    () => () => {
      if (isNested) return;
      setStyleElement(document, BRANDING_STYLE_ID, null);
      setStyleElement(document, THEME_STYLE_ID, null);
    },
    [isNested],
  );

  // Toast.Provider subscribes to the manager in an effect of its own, which React runs before this one (a
  // child's effects run first), so from here on toasts have a listener; any raised earlier are shown now.
  useEffect(() => {
    if (isNested) return;
    setToasterReady(true);
    return () => {
      setToasterReady(false);
    };
  }, [isNested]);

  const nestedContextValue = useMemo(() => ({ ...outerContext, direction }), [outerContext, direction]);
  const rootContextValue = useMemo(
    () => ({ themeMode, direction, branding, insideProvider: true }),
    [themeMode, direction, branding],
  );

  if (isNested) {
    return (
      <DesignSystemContext.Provider value={nestedContextValue}>
        <DirectionProvider direction={direction}>{children}</DirectionProvider>
      </DesignSystemContext.Provider>
    );
  }

  return (
    <DesignSystemContext.Provider value={rootContextValue}>
      <NonceContext.Provider value={nonce}>
        <CSPProvider nonce={nonce}>
          <DirectionProvider direction={direction}>
            <Tooltip.Provider delay={400}>
              <Toast.Provider toastManager={appToastManager} timeout={TOAST_TIMEOUT_MS} limit={TOAST_LIMIT}>
                {children}
                <AppToaster labels={toastLabelsOf(toastLabels)} />
              </Toast.Provider>
            </Tooltip.Provider>
          </DirectionProvider>
        </CSPProvider>
      </NonceContext.Provider>
    </DesignSystemContext.Provider>
  );
};
