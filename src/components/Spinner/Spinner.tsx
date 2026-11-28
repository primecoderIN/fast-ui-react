"use client";

import { useEffect, useState } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";

/** Figma: a 2px ring with a rounded arc, 14px inside a button and 20px on its own. */
const spinnerVariants = cva("shrink-0 animate-spin", {
  variants: {
    size: {
      tiny: "size-3.5",
      medium: "size-5",
      large: "size-8",
    },
  },
  defaultVariants: { size: "medium" },
});

/**
 * How long the status region is on the page, empty, before the label goes into it. Screen readers report a
 * change to a live region they already know; a region that arrives with its text is often not announced, and
 * one filled in the same moment it arrives fares no better.
 */
const LABEL_DELAY_MS = 100;

export interface SpinnerProps {
  /** "tiny" (14px) inside a button, "medium" (20px, the default) on its own, "large" (32px) in an empty area. */
  size?: "tiny" | "medium" | "large" | undefined;
  /**
   * What is loading, e.g. "Loading results". With a label the spinner is a status region (`role="status"`): it
   * goes on the page empty and the label goes into it a moment later, as visually hidden text, so that it is a
   * change screen readers report rather than a region that arrives with its text, which they often miss. Without a
   * label it is decorative (inside a busy button, say).
   */
  label?: string | undefined;
  /** Draw in the colour of the surrounding text instead of the teal on a grey ring. */
  inherit?: boolean | undefined;
  /** Classes for the ring itself, e.g. a margin. */
  className?: string | undefined;
}

/** A spinning arc on a faint ring. */
export const Spinner = ({ size, label, inherit = false, className }: SpinnerProps) => {
  const hasLabel = Boolean(label);
  // Whether the region has been on the page long enough to take its label.
  const [ready, setReady] = useState(false);
  const isReady = hasLabel && ready;

  useEffect(() => {
    if (!hasLabel) return;
    const timer = setTimeout(() => {
      setReady(true);
    }, LABEL_DELAY_MS);
    return () => {
      clearTimeout(timer);
      setReady(false);
    };
  }, [hasLabel]);

  const ring = (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={cn(spinnerVariants({ size }), className)}>
      <circle
        cx="10"
        cy="10"
        r="8"
        strokeWidth="2.5"
        className={inherit ? "stroke-current opacity-30" : "stroke-line"}
      />
      <path
        d="M18 10a8 8 0 01-8 8"
        strokeWidth="2.5"
        strokeLinecap="round"
        className={inherit ? "stroke-current" : "stroke-primary"}
      />
    </svg>
  );

  // A live region announces the text it holds, not a name given to it, so the label is text inside it.
  return label ? (
    <span role="status" className="inline-flex shrink-0">
      {ring}
      <span className="sr-only">{isReady ? label : ""}</span>
    </span>
  ) : (
    ring
  );
};
