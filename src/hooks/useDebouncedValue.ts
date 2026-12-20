"use client";

import { useEffect, useState } from "react";

/**
 * Delays updating the returned value until `delayMs` milliseconds have passed since the last change to `value`.
 * Useful for search queries, live filters and expensive derived calculations.
 */
export const useDebouncedValue = <T>(value: T, delayMs: number): T => {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    if (delayMs <= 0) return;
    const timer = setTimeout(() => {
      setDebounced(value);
    }, delayMs);
    return () => {
      clearTimeout(timer);
    };
  }, [value, delayMs]);

  return delayMs <= 0 ? value : debounced;
};
