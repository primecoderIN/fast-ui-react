"use client";

import { useEffect, useRef, useState } from "react";

/** Options for `useTimeout()`. */
export interface UseTimeoutOptions {
  /** Automatically starts the timer on mount and when `delayMs` changes. Defaults to `true`. */
  autoStart?: boolean | undefined;
}

/** Imperative controls and status returned by `useTimeout()`. */
export interface UseTimeoutReturn {
  /** Starts (or restarts) the timeout countdown. */
  start: () => void;
  /** Cancels any active timeout without running the callback. */
  clear: () => void;
  /** `true` while a timeout is currently pending. */
  isPending: boolean;
}

/**
 * Schedules `callback` to run once after `delayMs` milliseconds, with imperative `start()`, `clear()` and
 * `isPending` state. Pass `delayMs = null` or `{ autoStart: false }` to control it manually.
 */
export const useTimeout = (
  callback: () => void,
  delayMs: number | null,
  options: UseTimeoutOptions = {},
): UseTimeoutReturn => {
  const { autoStart = true } = options;
  const shouldAutoStart = autoStart && delayMs !== null && delayMs >= 0;
  const scheduleKey = `${String(autoStart)}:${String(delayMs)}`;

  const callbackRef = useRef(callback);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [state, setState] = useState<{ pending: boolean; key: string }>({
    pending: shouldAutoStart,
    key: scheduleKey,
  });

  if (state.key !== scheduleKey) {
    setState({ pending: shouldAutoStart, key: scheduleKey });
  }

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const clear = (): void => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setState((previous) => (previous.pending ? { ...previous, pending: false } : previous));
  };

  const start = (): void => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (delayMs === null || delayMs < 0) {
      setState((previous) => (previous.pending ? { ...previous, pending: false } : previous));
      return;
    }
    setState((previous) => (previous.pending ? previous : { ...previous, pending: true }));
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setState((previous) => (previous.pending ? { ...previous, pending: false } : previous));
      callbackRef.current();
    }, delayMs);
  };

  useEffect(() => {
    if (!shouldAutoStart || delayMs === null) return;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setState((previous) => (previous.pending ? { ...previous, pending: false } : previous));
      callbackRef.current();
    }, delayMs);
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [shouldAutoStart, delayMs]);

  return { start, clear, isPending: state.pending };
};
