"use client";

import { createContext } from "react";
import type { TenantBranding } from "../theme/tenant-branding";
import type { TextDirection, ThemePreference } from "../types/direction";

/** The runtime theme state exposed by `DesignSystemProvider` to `useTheme()`. */
export interface DesignSystemContextValue {
  /** The theme preference passed to `DesignSystemProvider` (`"light"`, `"dark"`, or `"system"`). */
  themeMode: ThemePreference;
  /** The active text direction (`"ltr"` or `"rtl"`). */
  direction: TextDirection;
  /** The tenant branding passed to `DesignSystemProvider`, or `null` when using the default theme. */
  branding: TenantBranding | null;
  /** Whether a `DesignSystemProvider` is mounted above the caller. */
  insideProvider: boolean;
}

export const DEFAULT_DESIGN_SYSTEM_CONTEXT: DesignSystemContextValue = {
  themeMode: "light",
  direction: "ltr",
  branding: null,
  insideProvider: false,
};

/**
 * Carries the active `DesignSystemProvider` settings so `useTheme()` can read them without importing
 * the full provider (and its Base UI dependencies).
 */
export const DesignSystemContext = createContext<DesignSystemContextValue>(DEFAULT_DESIGN_SYSTEM_CONTEXT);
