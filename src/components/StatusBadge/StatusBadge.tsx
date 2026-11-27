"use client";

import type { ReactNode } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";
import type { ToneName } from "../../types/tone";

/**
 * The tone a status takes. Suggested mapping:
 * Active and Completed → success, In progress → info,
 * Needs review → warning, Failed → error, Inactive → neutral,
 * Pending → pending, On hold → reserved.
 */
export type StatusTone = ToneName;

/**
 * Figma's status pill: 12px medium on the tone's tint, `padding: 6px 9px`, at
 * least 74px wide so a column of them lines up; small is the tighter table badge.
 */
const statusBadgeVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-pill font-medium whitespace-nowrap",
  {
    variants: {
      size: {
        small: "px-2 py-0.5 text-tiny",
        medium: "min-w-18.5 px-2.25 py-1.5 text-caption",
      },
      tone: {
        success: "bg-success-tint text-success-text",
        warning: "bg-warning-tint text-warning-text",
        error: "bg-error-tint text-error-text",
        info: "bg-info-tint text-info-text",
        neutral: "bg-neutral-tint text-neutral-text",
        pending: "bg-pending-tint text-pending-text",
        reserved: "bg-reserved-tint text-reserved-text",
      },
    },
    defaultVariants: { size: "medium", tone: "neutral" },
  },
);

/** The dot is the tone's solid colour with a faint halo of it. */
const DOT: Record<StatusTone, string> = {
  success: "bg-success-solid ring-success-solid/12",
  warning: "bg-warning-solid ring-warning-solid/12",
  error: "bg-error-solid ring-error-solid/12",
  info: "bg-info-solid ring-info-solid/12",
  neutral: "bg-neutral-solid ring-neutral-solid/12",
  pending: "bg-pending-solid ring-pending-solid/12",
  reserved: "bg-reserved-solid ring-reserved-solid/12",
};

export interface StatusBadgeProps {
  tone: StatusTone;
  children: ReactNode;
  size?: "small" | "medium" | undefined;
  /** Puts a dot in the tone's colour before the label. */
  dot?: boolean | undefined;
  className?: string | undefined;
}

/** Maps a status to a consistent pill. The caller decides which status gets which tone. */
export const StatusBadge = ({
  tone,
  children,
  size = "medium",
  dot = false,
  className,
}: StatusBadgeProps) => (
  <span className={cn(statusBadgeVariants({ tone, size }), className)}>
    {dot ? <span aria-hidden="true" className={cn("size-1.5 rounded-full ring-3", DOT[tone])} /> : null}
    {children}
  </span>
);
