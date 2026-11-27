"use client";

import { cva, type VariantProps } from "class-variance-authority";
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

interface SpinnerProps extends VariantProps<typeof spinnerVariants> {
  /**
   * What is loading, e.g. "Loading results". With a label the spinner is a
   * status region that holds the label as visually hidden text, which a screen
   * reader announces; without one it is decorative (inside a busy button, say).
   */
  label?: string;
  /** Draw in the colour of the surrounding text instead of the teal on a grey ring. */
  inherit?: boolean;
  /** Classes for the ring itself, e.g. a margin. */
  className?: string;
}

/** A spinning arc on a faint ring. */
export const Spinner = ({ size, label, inherit = false, className }: SpinnerProps) => {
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
      <span className="sr-only">{label}</span>
    </span>
  ) : (
    ring
  );
};
