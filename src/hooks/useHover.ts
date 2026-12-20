"use client";

import { useEffect, useState } from "react";

/** Return value of `useHover()`. */
export interface UseHoverReturn<T extends HTMLElement = HTMLElement> {
  /** Callback ref to attach to the target element. */
  ref: (node: T | null) => void;
  /** `true` while the pointer is hovering over the element. */
  hovered: boolean;
}

/**
 * Tracks pointer hover state (`mouseenter` / `mouseleave`) for the element attached to the returned callback ref.
 */
export const useHover = <T extends HTMLElement = HTMLElement>(): UseHoverReturn<T> => {
  const [element, setElement] = useState<T | null>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!element) return;

    const onEnter = (): void => {
      setHovered(true);
    };
    const onLeave = (): void => {
      setHovered(false);
    };

    element.addEventListener("mouseenter", onEnter);
    element.addEventListener("mouseleave", onLeave);
    return () => {
      element.removeEventListener("mouseenter", onEnter);
      element.removeEventListener("mouseleave", onLeave);
      setHovered(false);
    };
  }, [element]);

  return { ref: setElement, hovered: element !== null && hovered };
};
