"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "../../utils/cn";

export interface BackToTopProps {
  /** Accessible name of the button (and its visible caption when `showLabel` is true). */
  label: string;
  /** Vertical scroll offset in pixels after which the button appears. Default `300`. */
  visibilityHeight?: number | undefined;
  /** Shows `label` next to the arrow icon instead of rendering an icon-only circle. Default `false`. */
  showLabel?: boolean | undefined;
  /** Always renders the button regardless of scroll position (useful in previews or static footers). Default `false`. */
  alwaysVisible?: boolean | undefined;
  /** Anchors the button to a fixed logical viewport corner or renders inline (`"static"`). Default `"bottom-end"`. */
  position?: "bottom-end" | "bottom-start" | "static" | undefined;
  /** Optional callback fired when clicked, in addition to scrolling the window to the top. */
  onClick?: (() => void) | undefined;
  /** Extra classes on the button, merged last. */
  className?: string | undefined;
}

/**
 * Floating accessible back-to-top button appearing once vertical scroll passes `visibilityHeight`, respecting
 * `prefers-reduced-motion` and logical RTL corner anchoring.
 */
export const BackToTop = ({
  label,
  visibilityHeight = 300,
  showLabel = false,
  alwaysVisible = false,
  position = "bottom-end",
  onClick,
  className,
}: BackToTopProps) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const update = () => {
      setVisible(window.scrollY >= visibilityHeight);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
    };
  }, [visibilityHeight]);

  if (!visible && !alwaysVisible) return null;

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    }
    onClick?.();
  };

  return (
    <button
      type="button"
      aria-label={label}
      onClick={scrollToTop}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-pill border border-line bg-surface text-fg shadow-md transition-colors hover:border-primary hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page focus-visible:outline-none",
        showLabel ? "h-10 px-4" : "size-11",
        position === "bottom-end" && "fixed inset-e-6 bottom-6 z-(--fast-z-sticky)",
        position === "bottom-start" && "fixed inset-s-6 bottom-6 z-(--fast-z-sticky)",
        className,
      )}
    >
      <ArrowUp aria-hidden="true" className="size-4.5" />
      {showLabel ? <span className="text-caption font-semibold">{label}</span> : null}
    </button>
  );
};
