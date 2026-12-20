"use client";

import { useEffect, useRef } from "react";

/** Options for `useDocumentTitle()`. */
export interface UseDocumentTitleOptions {
  /** Restores the previous `document.title` when the component unmounts. Defaults to `false`. */
  restoreOnUnmount?: boolean | undefined;
}

/**
 * Sets `document.title` whenever `title` changes, optionally restoring the prior title when unmounted.
 * Safe during server rendering (runs only in the browser).
 */
export const useDocumentTitle = (title: string, options: UseDocumentTitleOptions = {}): void => {
  const { restoreOnUnmount = false } = options;
  const previousTitleRef = useRef<string | null>(null);
  const restoreRef = useRef(restoreOnUnmount);

  useEffect(() => {
    restoreRef.current = restoreOnUnmount;
  }, [restoreOnUnmount]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (previousTitleRef.current === null) {
      previousTitleRef.current = document.title;
    }
    document.title = title;
  }, [title]);

  useEffect(
    () => () => {
      if (typeof document !== "undefined" && restoreRef.current && previousTitleRef.current !== null) {
        document.title = previousTitleRef.current;
      }
    },
    [],
  );
};
