"use client";

import { useWebStorage, type UseStorageOptions } from "./use-web-storage";

export type { UseStorageOptions };

/**
 * Reads and writes a JSON-serialized value in `window.localStorage`, syncing across components in the same tab
 * and across browser tabs. SSR- and hydration-safe: renders `defaultValue` on the server and during hydration.
 */
export const useLocalStorage = <T>(
  key: string,
  defaultValue: T,
  options?: UseStorageOptions<T>,
): readonly [T, (next: T | ((previous: T) => T)) => void, () => void] =>
  useWebStorage("local", key, defaultValue, options);
