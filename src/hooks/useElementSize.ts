"use client";

import { useEffect, useState } from "react";

/** Measured CSS pixel dimensions of a DOM element. */
export interface ElementSize {
  /** Element border-box width in CSS pixels (`0` before measurement or during SSR). */
  width: number;
  /** Element border-box height in CSS pixels (`0` before measurement or during SSR). */
  height: number;
}

/** Return value of `useElementSize()`. */
export interface UseElementSizeReturn<T extends HTMLElement = HTMLElement> extends ElementSize {
  /** Callback ref to attach to the element being observed. */
  ref: (node: T | null) => void;
}

const ZERO_SIZE: ElementSize = { width: 0, height: 0 };

/**
 * Observes a DOM element's rendered width and height via `ResizeObserver`.
 * Uses a callback ref so conditionally rendered elements are measured as soon as they mount.
 */
export const useElementSize = <T extends HTMLElement = HTMLElement>(): UseElementSizeReturn<T> => {
  const [element, setElement] = useState<T | null>(null);
  const [size, setSize] = useState<ElementSize>(ZERO_SIZE);

  useEffect(() => {
    if (!element) return;

    const measure = (): void => {
      const rect = element.getBoundingClientRect();
      const width = Math.round(rect.width * 100) / 100;
      const height = Math.round(rect.height * 100) / 100;
      setSize((previous) => (previous.width === width && previous.height === height ? previous : { width, height }));
    };

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);
      observer.observe(element);
      return () => {
        observer.disconnect();
      };
    }

    const frame = requestAnimationFrame(measure);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [element]);

  return {
    ref: setElement,
    width: element ? size.width : 0,
    height: element ? size.height : 0,
  };
};
