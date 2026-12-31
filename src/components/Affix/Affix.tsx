"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../../utils/cn";

export interface AffixProps {
  /** Distance from the top viewport edge in pixels where the element sticks. Default `0`. */
  offsetTop?: number | undefined;
  /** Distance from the bottom viewport edge in pixels; when provided, affixes to the bottom instead of the top. */
  offsetBottom?: number | undefined;
  /** Called whenever the element enters or leaves the affixed sticky state. */
  onAffixedChange?: ((affixed: boolean) => void) | undefined;
  /** Extra classes on the sticky container, merged last. */
  className?: string | undefined;
  /** Sticky content. */
  children: ReactNode;
}

/**
 * Sticky container that observes when its content enters the affixed state via `IntersectionObserver`
 * (SSR-safe, zero scroll-event jank), marks the wrapper with `data-affixed`, and notifies `onAffixedChange`.
 */
export const Affix = ({ offsetTop = 0, offsetBottom, onAffixedChange, className, children }: AffixProps) => {
  const topSentinelRef = useRef<HTMLDivElement>(null);
  const bottomSentinelRef = useRef<HTMLDivElement>(null);
  const [affixed, setAffixed] = useState(false);
  const onChangeRef = useRef(onAffixedChange);
  const affixedRef = useRef(false);

  useEffect(() => {
    onChangeRef.current = onAffixedChange;
  }, [onAffixedChange]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const isBottom = offsetBottom !== undefined;
    const target = isBottom ? bottomSentinelRef.current : topSentinelRef.current;
    if (!target) return;
    const rootMargin = isBottom ? `0px 0px -${String(offsetBottom)}px 0px` : `-${String(offsetTop)}px 0px 0px 0px`;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        const next = isBottom
          ? !entry.isIntersecting && entry.boundingClientRect.bottom >= window.innerHeight - offsetBottom
          : !entry.isIntersecting && entry.boundingClientRect.top <= offsetTop;
        if (next !== affixedRef.current) {
          affixedRef.current = next;
          setAffixed(next);
          onChangeRef.current?.(next);
        }
      },
      { rootMargin, threshold: 0 },
    );

    observer.observe(target);
    return () => {
      observer.disconnect();
    };
  }, [offsetTop, offsetBottom]);

  return (
    <>
      <div ref={topSentinelRef} aria-hidden="true" className="h-px w-full" />
      <div
        data-affixed={affixed ? "" : undefined}
        style={offsetBottom === undefined ? { top: offsetTop } : { bottom: offsetBottom }}
        className={cn("sticky z-(--fast-z-sticky)", className)}
      >
        {children}
      </div>
      <div ref={bottomSentinelRef} aria-hidden="true" className="h-px w-full" />
    </>
  );
};
