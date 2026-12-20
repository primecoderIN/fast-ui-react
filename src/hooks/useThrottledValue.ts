"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Limits how frequently the returned value updates to at most once every `intervalMs` milliseconds,
 * always delivering the latest trailing value once the window finishes.
 */
export const useThrottledValue = <T>(value: T, intervalMs: number): T => {
  const [throttled, setThrottled] = useState<T>(value);
  const lastUpdatedRef = useRef<number>(0);

  useEffect(() => {
    if (intervalMs <= 0) return;
    const now = Date.now();
    const elapsed = now - lastUpdatedRef.current;
    const remaining = lastUpdatedRef.current === 0 ? 0 : intervalMs - elapsed;

    const timer = setTimeout(
      () => {
        lastUpdatedRef.current = Date.now();
        setThrottled(value);
      },
      Math.max(0, remaining),
    );

    return () => {
      clearTimeout(timer);
    };
  }, [value, intervalMs]);

  return intervalMs <= 0 ? value : throttled;
};
