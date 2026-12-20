"use client";

import type { ReactNode } from "react";
import { Progress } from "@base-ui/react/progress";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";
import { clampProgress } from "./progress-math";

export type ProgressTone = "primary" | "success" | "warning" | "error";

const trackVariants = cva("relative block w-full overflow-hidden", {
  variants: {
    size: {
      thin: "h-0.5",
      medium: "h-1.5 rounded-pill",
      large: "h-2.5 rounded-pill",
    },
    tone: {
      primary: "bg-primary-light",
      success: "bg-success-tint",
      warning: "bg-warning-tint",
      error: "bg-error-tint",
    },
  },
  defaultVariants: { size: "thin", tone: "primary" },
});

const fillVariants = cva("h-full transition-[width] duration-150 ease-standard motion-reduce:transition-none", {
  variants: {
    tone: {
      primary: "bg-primary",
      success: "bg-success-solid",
      warning: "bg-warning-solid",
      error: "bg-error-solid",
    },
  },
  defaultVariants: { tone: "primary" },
});

export interface ProgressBarProps {
  /** What is in progress, e.g. "Loading" or "Uploading files". */
  label: string;
  /**
   * Current progress from `0` to `max`. Omit (or pass `null`) for an indeterminate sliding bar when the total is
   * unknown.
   */
  value?: number | null | undefined;
  /** Maximum value when `value` is given. Defaults to `100`. */
  max?: number | undefined;
  /**
   * What a screen reader says in place of the numeric value, in the app's language (e.g. "3 of 5 files uploaded" or
   * "Refreshing the list"). When omitted on an indeterminate bar, no value text is written so Base UI's English default
   * never leaks.
   */
  valueText?: string | undefined;
  /** Semantic colour of the fill. Defaults to `"primary"`. */
  tone?: ProgressTone | undefined;
  /**
   * Height of the track: `"thin"` (2px, default when indeterminate), `"medium"` (6px, default when determinate) or
   * `"large"` (10px).
   */
  size?: "thin" | "medium" | "large" | undefined;
  /** Show `label` visually above the bar. */
  showLabel?: boolean | undefined;
  /** Optional formatted value shown at the end edge above the bar, e.g. `"60%"` or `"3 / 5"`. */
  displayValue?: ReactNode | undefined;
  /** Classes for the bar container, e.g. a margin or width. */
  className?: string | undefined;
}

/**
 * A progress bar: with `value` (0 to `max`) it fills to show how far a task has gone; without a value a block slides
 * across it to show activity of unknown length. Respects right-to-left reading order and reduced motion.
 */
export const ProgressBar = ({
  label,
  value,
  max = 100,
  valueText,
  tone = "primary",
  size,
  showLabel = false,
  displayValue,
  className,
}: ProgressBarProps) => {
  const isDeterminate = typeof value === "number";
  const resolvedSize = size ?? (isDeterminate ? "medium" : "thin");
  const clamped = isDeterminate ? clampProgress(value, max) : null;
  const hasHeader = showLabel || displayValue !== undefined;

  return (
    <Progress.Root
      value={clamped ? clamped.value : null}
      min={0}
      max={clamped ? clamped.max : 100}
      aria-label={label}
      // Base UI's own text for a bar with no value is English ("indeterminate progress"), and its
      // `getAriaValueText` always writes the attribute, even empty. Passing the attribute itself replaces Base UI's,
      // and when it is undefined the bar has none.
      aria-valuetext={valueText}
      className={cn("block w-full", className)}
    >
      {hasHeader ? (
        <div className="mb-1.5 flex items-baseline justify-between gap-2 text-caption">
          {showLabel ? <span className="truncate font-medium text-fg">{label}</span> : <span />}
          {displayValue !== undefined ? (
            <span className="shrink-0 font-medium text-fg-secondary tabular-nums">{displayValue}</span>
          ) : null}
        </div>
      ) : null}
      <Progress.Track className={trackVariants({ size: resolvedSize, tone })}>
        {clamped ? (
          <Progress.Indicator
            className={cn(fillVariants({ tone }), resolvedSize !== "thin" && "rounded-pill")}
            style={{ width: `${String(clamped.percent)}%` }}
          />
        ) : (
          /* Placed with a logical offset, so the block travels the way the text runs (see `slide` in theme.css). The
             global reduced-motion rule would leave it at its start, outside the track, so it gets a still look. */
          <Progress.Indicator
            className={cn(
              "absolute inset-y-0 inset-s-[-40%] w-2/5 animate-slide motion-reduce:inset-s-0 motion-reduce:w-full motion-reduce:animate-none motion-reduce:opacity-50",
              fillVariants({ tone }),
            )}
          />
        )}
      </Progress.Track>
    </Progress.Root>
  );
};
