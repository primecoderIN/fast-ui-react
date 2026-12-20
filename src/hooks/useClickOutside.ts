"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Options for `useClickOutside()`. */
export interface UseClickOutsideOptions {
  /** Enables or disables outside-click detection. Defaults to `true`. */
  enabled?: boolean | undefined;
  /** Additional element refs treated as inside (such as a separate toggle button). */
  ignoreRefs?: readonly RefObject<HTMLElement | null>[] | undefined;
}

const isInsideElement = (element: HTMLElement | null, target: Node | null, path: readonly EventTarget[]): boolean => {
  if (!element) return false;
  if (path.includes(element)) return true;
  return target !== null && element.contains(target);
};

/**
 * Invokes `handler` whenever a `mousedown` or `touchstart` event occurs outside the returned ref (and any
 * `ignoreRefs`). Useful for custom popovers, dropdowns and inline editors.
 */
export const useClickOutside = <T extends HTMLElement = HTMLElement>(
  handler: (event: MouseEvent | TouchEvent) => void,
  options: UseClickOutsideOptions = {},
): RefObject<T | null> => {
  const { enabled = true, ignoreRefs } = options;
  const ref = useRef<T | null>(null);
  const handlerRef = useRef(handler);
  const ignoreRefsRef = useRef(ignoreRefs);

  useEffect(() => {
    handlerRef.current = handler;
    ignoreRefsRef.current = ignoreRefs;
  }, [handler, ignoreRefs]);

  useEffect(() => {
    if (!enabled || typeof document === "undefined") return;

    const onPointerDown = (event: MouseEvent | TouchEvent): void => {
      const target = event.target instanceof Node ? event.target : null;
      const path = typeof event.composedPath === "function" ? event.composedPath() : [];

      if (isInsideElement(ref.current, target, path)) return;
      const ignored = ignoreRefsRef.current;
      if (ignored) {
        for (const extra of ignored) {
          if (isInsideElement(extra.current, target, path)) return;
        }
      }
      handlerRef.current(event);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [enabled]);

  return ref;
};
