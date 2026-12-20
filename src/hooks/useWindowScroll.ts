"use client";

import { useSyncExternalStore } from "react";

/** Current window scroll offset in CSS pixels. */
export interface WindowScrollPosition {
  /** Horizontal scroll offset (`window.scrollX`). */
  x: number;
  /** Vertical scroll offset (`window.scrollY`). */
  y: number;
}

/** Imperatively scrolls the window (wraps `window.scrollTo`). */
export type ScrollToWindow = (options: ScrollToOptions) => void;

const SERVER_SCROLL: WindowScrollPosition = { x: 0, y: 0 };
let cachedScroll: WindowScrollPosition = SERVER_SCROLL;

const subscribe = (onStoreChange: () => void): (() => void) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("scroll", onStoreChange, { passive: true });
  window.addEventListener("resize", onStoreChange, { passive: true });
  return () => {
    window.removeEventListener("scroll", onStoreChange);
    window.removeEventListener("resize", onStoreChange);
  };
};

const getSnapshot = (): WindowScrollPosition => {
  if (typeof window === "undefined") return SERVER_SCROLL;
  const x = Math.round(window.scrollX);
  const y = Math.round(window.scrollY);
  if (cachedScroll.x !== x || cachedScroll.y !== y) {
    cachedScroll = { x, y };
  }
  return cachedScroll;
};

const getServerSnapshot = (): WindowScrollPosition => SERVER_SCROLL;

const scrollTo: ScrollToWindow = (options) => {
  if (typeof window === "undefined") return;
  window.scrollTo(options);
};

/**
 * Tracks the window's scroll position (`{ x, y }`) and returns a stable `scrollTo` helper.
 * SSR- and hydration-safe: returns `{ x: 0, y: 0 }` during server rendering and initial hydration.
 */
export const useWindowScroll = (): readonly [WindowScrollPosition, ScrollToWindow] => {
  const position = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return [position, scrollTo] as const;
};
