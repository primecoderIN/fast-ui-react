"use client";

import { useSyncExternalStore } from "react";

/** Browser viewport dimensions in CSS pixels. */
export interface ViewportSize {
  /** `window.innerWidth` (`0` during SSR and initial hydration). */
  width: number;
  /** `window.innerHeight` (`0` during SSR and initial hydration). */
  height: number;
}

const SERVER_VIEWPORT: ViewportSize = { width: 0, height: 0 };
let cachedViewport: ViewportSize = SERVER_VIEWPORT;

const subscribe = (onStoreChange: () => void): (() => void) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("resize", onStoreChange, { passive: true });
  window.addEventListener("orientationchange", onStoreChange, { passive: true });
  return () => {
    window.removeEventListener("resize", onStoreChange);
    window.removeEventListener("orientationchange", onStoreChange);
  };
};

const getSnapshot = (): ViewportSize => {
  if (typeof window === "undefined") return SERVER_VIEWPORT;
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (cachedViewport.width !== width || cachedViewport.height !== height) {
    cachedViewport = { width, height };
  }
  return cachedViewport;
};

const getServerSnapshot = (): ViewportSize => SERVER_VIEWPORT;

/**
 * Tracks `window.innerWidth` and `window.innerHeight` on `resize` and `orientationchange`.
 * SSR- and hydration-safe: returns `{ width: 0, height: 0 }` during server rendering and initial hydration.
 */
export const useViewportSize = (): ViewportSize => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
