"use client";

import { useEffect, useRef } from "react";

/**
 * Runs `callback` every `delayMs` milliseconds. Pass `null` (or a negative number) to pause the interval.
 * Updating `callback` always runs the latest closure without resetting the active interval timer.
 */
export const useInterval = (callback: () => void, delayMs: number | null): void => {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delayMs === null || delayMs < 0) return;
    const id = setInterval(() => {
      callbackRef.current();
    }, delayMs);
    return () => {
      clearInterval(id);
    };
  }, [delayMs]);
};
