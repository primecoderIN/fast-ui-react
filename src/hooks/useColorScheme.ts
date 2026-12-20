"use client";

import type { ThemeMode } from "../types/direction";
import { useMediaQuery } from "./useMediaQuery";

/**
 * Returns the operating system's preferred colour scheme (`"light"` or `"dark"`), updating live when it changes.
 * SSR- and hydration-safe: returns `serverValue` (default `"light"`) during server rendering and initial hydration.
 */
export const useColorScheme = (serverValue: ThemeMode = "light"): ThemeMode => {
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)", serverValue === "dark");
  return prefersDark ? "dark" : "light";
};
