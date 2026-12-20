"use client";

import { useWebStorage, type UseStorageOptions } from "./use-web-storage";

/**
 * Reads and writes a JSON-serialized value in `window.sessionStorage`, syncing across components in the same tab.
 * SSR- and hydration-safe: renders `defaultValue` on the server and during hydration.
 */
export const useSessionStorage = <T>(
  key: string,
  defaultValue: T,
  options?: UseStorageOptions<T>,
): readonly [T, (next: T | ((previous: T) => T)) => void, () => void] =>
  useWebStorage("session", key, defaultValue, options);
