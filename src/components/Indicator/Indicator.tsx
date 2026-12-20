"use client";

import type { ReactNode } from "react";
import { cva } from "class-variance-authority";
import type { ToneName } from "../../types/tone";
import { cn } from "../../utils/cn";

export type IndicatorTone = ToneName | "primary";
export type IndicatorPosition = "top-end" | "top-start" | "bottom-end" | "bottom-start";

const POSITION: Record<IndicatorPosition, string> = {
  "top-end": "top-0 end-0 -translate-y-1/3 translate-x-1/3 rtl:-translate-x-1/3",
  "top-start": "top-0 start-0 -translate-y-1/3 -translate-x-1/3 rtl:translate-x-1/3",
  "bottom-end": "bottom-0 end-0 translate-y-1/3 translate-x-1/3 rtl:-translate-x-1/3",
  "bottom-start": "bottom-0 start-0 translate-y-1/3 -translate-x-1/3 rtl:translate-x-1/3",
};

const dotToneVariants = cva("rounded-full ring-2 ring-surface", {
  variants: {
    tone: {
      primary: "bg-primary",
      success: "bg-success-solid",
      warning: "bg-warning-solid",
      error: "bg-error-solid",
      info: "bg-info-solid",
      neutral: "bg-neutral-solid",
      pending: "bg-pending-solid",
      reserved: "bg-reserved-solid",
    },
    size: {
      small: "size-2",
      medium: "size-2.5",
    },
  },
  defaultVariants: { tone: "error", size: "medium" },
});

/**
 * When text or a count sits inside the indicator, every tone uses an AA-verified background/text pair so counts
 * stay readable in both light and dark themes.
 */
const badgeToneVariants = cva(
  "inline-flex items-center justify-center rounded-pill leading-none font-semibold tabular-nums ring-2 ring-surface",
  {
    variants: {
      tone: {
        primary: "bg-primary text-on-primary",
        error: "bg-destructive text-on-destructive",
        success: "bg-success-tint text-success-text",
        warning: "bg-warning-tint text-warning-text",
        info: "bg-info-tint text-info-text",
        neutral: "bg-neutral-tint text-neutral-text",
        pending: "bg-pending-tint text-pending-text",
        reserved: "bg-reserved-tint text-reserved-text",
      },
      size: {
        small: "h-4 min-w-4 px-1 text-micro",
        medium: "h-4.5 min-w-4.5 px-1.25 text-micro",
      },
    },
    defaultVariants: { tone: "error", size: "medium" },
  },
);

export interface IndicatorProps {
  /** The element the indicator sits on, such as an `Avatar`, `Button` or `IconTile`. */
  children: ReactNode;
  /** Optional count or short label inside the badge (e.g. `3`, `"99+"`). Omit for a plain dot. */
  content?: ReactNode | undefined;
  /** Colour tone of the dot or badge. Defaults to `"error"`. */
  tone?: IndicatorTone | undefined;
  /** Logical corner of the child. Mirrors automatically in right-to-left. Defaults to `"top-end"`. */
  position?: IndicatorPosition | undefined;
  /** `"small"` or `"medium"` (default). */
  size?: "small" | "medium" | undefined;
  /** Hides the indicator while keeping `children` mounted (e.g. `hidden={count === 0}`). */
  hidden?: boolean | undefined;
  /** Gently pulses a dot indicator to draw attention; disabled under reduced motion. */
  pulse?: boolean | undefined;
  /** Screen-reader text describing the indicator (e.g. `"3 unread messages"` or `"Online"`). Omit when decorative. */
  label?: string | undefined;
  className?: string | undefined;
}

/**
 * Anchors a status dot or count badge onto a corner of another element, such as an avatar or toolbar button.
 */
export const Indicator = ({
  children,
  content,
  tone = "error",
  position = "top-end",
  size = "medium",
  hidden = false,
  pulse = false,
  label,
  className,
}: IndicatorProps) => {
  const hasContent = content !== undefined && content !== null && content !== "";

  return (
    <span className={cn("relative inline-flex shrink-0 align-middle", className)}>
      {children}
      {!hidden ? (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute z-1",
              POSITION[position],
              hasContent ? badgeToneVariants({ tone, size }) : dotToneVariants({ tone, size }),
              pulse && !hasContent && "animate-pulse motion-reduce:animate-none",
            )}
          >
            {hasContent ? content : null}
          </span>
          {label ? <span className="sr-only">{label}</span> : null}
        </>
      ) : null}
    </span>
  );
};
