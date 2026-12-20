"use client";

import { useContext } from "react";
import { DesignSystemContext } from "../provider/design-system-context";
import type { TenantBranding } from "../theme/tenant-branding";
import type { TextDirection, ThemeMode, ThemePreference } from "../types/direction";
import { useColorScheme } from "./useColorScheme";

/** Live theme, direction and tenant branding exposed by `useTheme()`. */
export interface ThemeContextValue {
  /** The theme preference passed to `DesignSystemProvider` (`"light"`, `"dark"`, or `"system"`). */
  themeMode: ThemePreference;
  /** The active resolved colour mode (`"light"` or `"dark"`). Resolves `"system"` against the OS preference. */
  resolvedTheme: ThemeMode;
  /** The active text direction (`"ltr"` or `"rtl"`). */
  direction: TextDirection;
  /** The tenant branding passed to `DesignSystemProvider`, or `null` when using the default theme. */
  branding: TenantBranding | null;
  /** `true` when rendered inside a `DesignSystemProvider`. */
  insideProvider: boolean;
}

/**
 * Reads the active theme mode, resolved colour scheme, text direction and tenant branding from the nearest
 * `DesignSystemProvider`. Outside a provider it returns safe light/LTR defaults with `insideProvider: false`.
 */
export const useTheme = (): ThemeContextValue => {
  const context = useContext(DesignSystemContext);
  const systemScheme = useColorScheme("light");
  const resolvedTheme: ThemeMode = context.themeMode === "system" ? systemScheme : context.themeMode;

  return {
    themeMode: context.themeMode,
    resolvedTheme,
    direction: context.direction,
    branding: context.branding,
    insideProvider: context.insideProvider,
  };
};
