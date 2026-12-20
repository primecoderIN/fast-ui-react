"use client";

import { useEffect, useState } from "react";

/** Options for `useIntersectionObserver()`. */
export interface UseIntersectionObserverOptions {
  /** Scroll container used as the viewport, or `null` for the browser viewport. */
  root?: Element | Document | null | undefined;
  /** Margin around the root, as a CSS margin string (e.g. `"0px 0px 100px 0px"`). */
  rootMargin?: string | undefined;
  /** Visibility threshold(s) between `0` and `1`. Defaults to `0`. */
  threshold?: number | readonly number[] | undefined;
  /** Stops observing once the element has intersected at least once. Defaults to `false`. */
  freezeOnceVisible?: boolean | undefined;
  /** Enables or disables observation. Defaults to `true`. */
  enabled?: boolean | undefined;
}

/** Return value of `useIntersectionObserver()`. */
export interface UseIntersectionObserverReturn<T extends HTMLElement = HTMLElement> {
  /** Callback ref to attach to the element being observed. */
  ref: (node: T | null) => void;
  /** Latest `IntersectionObserverEntry`, or `null` before the first observation. */
  entry: IntersectionObserverEntry | null;
  /** Convenience boolean mirroring `Boolean(entry?.isIntersecting)`. */
  isIntersecting: boolean;
}

/**
 * Tracks whether a DOM element intersects the viewport or a scrollable root via `IntersectionObserver`.
 * Supports `freezeOnceVisible` for lazy reveals and scroll-triggered loading.
 */
export const useIntersectionObserver = <T extends HTMLElement = HTMLElement>(
  options: UseIntersectionObserverOptions = {},
): UseIntersectionObserverReturn<T> => {
  const { root = null, rootMargin = "0px", threshold = 0, freezeOnceVisible = false, enabled = true } = options;
  const [element, setElement] = useState<T | null>(null);
  const [entry, setEntry] = useState<IntersectionObserverEntry | null>(null);

  const thresholdKey = Array.isArray(threshold) ? threshold.join(",") : String(threshold);
  const frozen = freezeOnceVisible && Boolean(entry?.isIntersecting);

  useEffect(() => {
    if (!enabled || frozen || !element || typeof IntersectionObserver === "undefined") return;

    const thresholds = thresholdKey.split(",").map(Number);
    const observer = new IntersectionObserver(
      (entries) => {
        const latest = entries[0];
        if (latest) setEntry(latest);
      },
      { root, rootMargin, threshold: thresholds },
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [element, enabled, frozen, root, rootMargin, thresholdKey]);

  return {
    ref: setElement,
    entry,
    isIntersecting: Boolean(entry?.isIntersecting),
  };
};
