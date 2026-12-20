"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/**
 * Evaluates a CSS media query string and updates live whenever the match result changes.
 * SSR- and hydration-safe: returns `serverValue` (default `false`) on the server and during initial hydration.
 */
export const useMediaQuery = (query: string, serverValue = false): boolean => {
  const subscribe = (onStoreChange: () => void): (() => void) => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
    const media = window.matchMedia(query);
    media.addEventListener("change", onStoreChange);
    return () => {
      media.removeEventListener("change", onStoreChange);
    };
  };

  const getSnapshot = (): boolean => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return serverValue;
    return window.matchMedia(query).matches;
  };

  const getServerSnapshot = (): boolean => serverValue;

  return useSyncExternalStore(query ? subscribe : noopSubscribe, getSnapshot, getServerSnapshot);
};
