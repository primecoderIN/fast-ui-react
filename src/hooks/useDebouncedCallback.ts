"use client";

import { useEffect, useRef } from "react";

/** A debounced callback with `.cancel()` and `.flush()` controls. */
export interface DebouncedCallback<Args extends readonly unknown[]> {
  /** Schedules the callback to run after the debounce delay. */
  (...args: Args): void;
  /** Cancels any pending invocation. */
  cancel: () => void;
  /** Runs any pending invocation immediately and clears its timer. */
  flush: () => void;
}

/**
 * Returns a debounced version of `callback` that waits `delayMs` milliseconds after the last call before invoking
 * the latest callback. Cleans up any pending timer on unmount and exposes `.cancel()` and `.flush()`.
 */
export const useDebouncedCallback = <Args extends readonly unknown[]>(
  callback: (...args: Args) => void,
  delayMs: number,
): DebouncedCallback<Args> => {
  const callbackRef = useRef(callback);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingArgsRef = useRef<Args | null>(null);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      pendingArgsRef.current = null;
    },
    [],
  );

  const debounced = ((...args: Args): void => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    if (delayMs <= 0) {
      timerRef.current = null;
      pendingArgsRef.current = null;
      callbackRef.current(...args);
      return;
    }
    pendingArgsRef.current = args;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      const pending = pendingArgsRef.current;
      pendingArgsRef.current = null;
      if (pending !== null) callbackRef.current(...pending);
    }, delayMs);
  }) as DebouncedCallback<Args>;

  debounced.cancel = (): void => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    pendingArgsRef.current = null;
  };

  debounced.flush = (): void => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const args = pendingArgsRef.current;
    pendingArgsRef.current = null;
    if (args !== null) callbackRef.current(...args);
  };

  return debounced;
};
