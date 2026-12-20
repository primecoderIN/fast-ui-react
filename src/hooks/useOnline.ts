"use client";

import { useSyncExternalStore } from "react";

const subscribe = (onStoreChange: () => void): (() => void) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("online", onStoreChange);
  window.addEventListener("offline", onStoreChange);
  return () => {
    window.removeEventListener("online", onStoreChange);
    window.removeEventListener("offline", onStoreChange);
  };
};

const getSnapshot = (): boolean => (typeof navigator === "undefined" ? true : navigator.onLine);
const getServerSnapshot = (): boolean => true;

/**
 * Tracks browser network connectivity (`navigator.onLine`), updating live on `online` and `offline` events.
 * SSR- and hydration-safe: returns `true` during server rendering and initial hydration.
 */
export const useOnline = (): boolean => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
