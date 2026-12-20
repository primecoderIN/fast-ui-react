"use client";

import { useMediaQuery } from "./useMediaQuery";

/**
 * Returns `true` when the user's system requests reduced motion (`prefers-reduced-motion: reduce`).
 * SSR- and hydration-safe: returns `serverValue` (default `false`) during server rendering and hydration.
 */
export const useReducedMotion = (serverValue = false): boolean =>
  useMediaQuery("(prefers-reduced-motion: reduce)", serverValue);
