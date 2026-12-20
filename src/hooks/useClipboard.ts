"use client";

import { useEffect, useRef, useState } from "react";

/** Options for `useClipboard()`. */
export interface UseClipboardOptions {
  /** Milliseconds before `copied` resets back to `false`. Defaults to `2000`. */
  timeoutMs?: number | undefined;
}

/** Return value of `useClipboard()`. */
export interface UseClipboardReturn {
  /** Writes `text` to the clipboard. Resolves to `true` on success and `false` on failure. */
  copy: (text: string) => Promise<boolean>;
  /** `true` for `timeoutMs` milliseconds after a successful copy. */
  copied: boolean;
  /** The last clipboard error, or `null`. */
  error: Error | null;
  /** Clears `copied` and `error` immediately. */
  reset: () => void;
}

/**
 * Copies text to the system clipboard via the Async Clipboard API and exposes a timed `copied` flag for UI feedback.
 */
export const useClipboard = (options: UseClipboardOptions = {}): UseClipboardReturn => {
  const { timeoutMs = 2000 } = options;
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = (): void => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const reset = (): void => {
    clearTimer();
    setCopied(false);
    setError(null);
  };

  const copy = async (text: string): Promise<boolean> => {
    clearTimer();
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      const unavailable = new Error("Clipboard API is not available in this environment.");
      setCopied(false);
      setError(unavailable);
      return false;
    }
    try {
      await navigator.clipboard.writeText(text);
      setError(null);
      setCopied(true);
      if (timeoutMs > 0) {
        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          setCopied(false);
        }, timeoutMs);
      }
      return true;
    } catch (caught) {
      const normalized = caught instanceof Error ? caught : new Error(String(caught));
      setCopied(false);
      setError(normalized);
      return false;
    }
  };

  return { copy, copied, error, reset };
};
