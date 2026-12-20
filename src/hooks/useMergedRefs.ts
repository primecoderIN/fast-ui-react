"use client";

import { useCallback, useLayoutEffect, useRef, type Ref, type RefCallback } from "react";

const assignRef = <T>(ref: Ref<T> | undefined, node: T | null): (() => void) | undefined => {
  if (!ref) return undefined;
  if (typeof ref === "function") {
    const cleanup = ref(node);
    if (typeof cleanup === "function") return cleanup;
    if (node !== null) {
      return () => {
        ref(null);
      };
    }
    return undefined;
  }
  ref.current = node;
  if (node !== null) {
    return () => {
      ref.current = null;
    };
  }
  return undefined;
};

/**
 * Combines multiple React refs (object refs, callback refs, and React 19 cleanup refs) into one stable callback ref.
 * Useful when combining a forwarded `ref` with hook refs such as `useClickOutside`, `useElementSize` or `useHover`.
 */
export const useMergedRefs = <T>(...refs: readonly (Ref<T> | undefined)[]): RefCallback<T> => {
  const refsRef = useRef(refs);
  const nodeRef = useRef<T | null>(null);
  const cleanupsRef = useRef<Map<Ref<T>, () => void>>(new Map());

  useLayoutEffect(() => {
    const previousRefs = refsRef.current;
    refsRef.current = refs;
    const node = nodeRef.current;
    if (node === null) return;

    const nextSet = new Set<Ref<T>>();
    for (const ref of refs) {
      if (ref) nextSet.add(ref);
    }

    for (const previous of previousRefs) {
      if (previous && !nextSet.has(previous)) {
        const cleanup = cleanupsRef.current.get(previous);
        if (cleanup) {
          cleanup();
          cleanupsRef.current.delete(previous);
        }
      }
    }

    for (const next of nextSet) {
      if (!cleanupsRef.current.has(next)) {
        const cleanup = assignRef(next, node);
        if (cleanup) cleanupsRef.current.set(next, cleanup);
      }
    }
  });

  return useCallback((node: T | null) => {
    nodeRef.current = node;
    for (const cleanup of cleanupsRef.current.values()) cleanup();
    cleanupsRef.current.clear();

    if (node !== null) {
      for (const ref of refsRef.current) {
        if (!ref || cleanupsRef.current.has(ref)) continue;
        const cleanup = assignRef(ref, node);
        if (cleanup) cleanupsRef.current.set(ref, cleanup);
      }
      return () => {
        nodeRef.current = null;
        for (const cleanup of cleanupsRef.current.values()) cleanup();
        cleanupsRef.current.clear();
      };
    }
  }, []);
};
