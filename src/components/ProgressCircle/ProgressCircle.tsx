"use client";

import type { ReactNode } from "react";
import { Progress } from "@base-ui/react/progress";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";
import { circleStroke, clampProgress } from "../ProgressBar/progress-math";
import type { ProgressTone } from "../ProgressBar/ProgressBar";

const SIZE_MAP = {
  small: { box: "size-10", text: "text-micro", stroke: 4 },
  medium: { box: "size-16", text: "text-caption", stroke: 5 },
  large: { box: "size-24", text: "text-body-sm", stroke: 6 },
} as const;

const indicatorVariants = cva(
  "transition-[stroke-dashoffset] duration-150 ease-standard motion-reduce:transition-none",
  {
    variants: {
      tone: {
        primary: "stroke-primary",
        success: "stroke-success-solid",
        warning: "stroke-warning-solid",
        error: "stroke-error-solid",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

const trackVariants = cva("", {
  variants: {
    tone: {
      primary: "stroke-primary-light",
      success: "stroke-success-tint",
      warning: "stroke-warning-tint",
      error: "stroke-error-tint",
    },
  },
  defaultVariants: { tone: "primary" },
});

export type ProgressCircleSize = keyof typeof SIZE_MAP;

export interface ProgressCircleProps {
  /** Accessible name of what is in progress, e.g. "Profile completeness" or "Loading". */
  label: string;
  /**
   * Current progress from `0` to `max`. Omit (or pass `null`) for an indeterminate spinning ring when the total is
   * unknown.
   */
  value?: number | null | undefined;
  /** Maximum value when `value` is given. Defaults to `100`. */
  max?: number | undefined;
  /** What a screen reader announces in place of the numeric value, in the app's language. */
  valueText?: string | undefined;
  /** Ring diameter: `"small"` (40px), `"medium"` (64px, default) or `"large"` (96px). */
  size?: ProgressCircleSize | undefined;
  /** Semantic colour of the ring. Defaults to `"primary"`. */
  tone?: ProgressTone | undefined;
  /** Ring stroke thickness in viewBox units (0–64 coordinate space). Defaults per size. */
  strokeWidth?: number | undefined;
  /** Content centred inside the ring, such as `"72%"` or an icon. */
  children?: ReactNode | undefined;
  /** Classes for the outer element, e.g. a margin. */
  className?: string | undefined;
}

const VIEWBOX = 64;
const CENTER = VIEWBOX / 2;

/**
 * A circular progress ring: with `value` (0 to `max`) an arc fills clockwise from the top; without a value a quarter
 * arc spins continuously. Optional content sits centred in the middle.
 */
export const ProgressCircle = ({
  label,
  value,
  max = 100,
  valueText,
  size = "medium",
  tone = "primary",
  strokeWidth,
  children,
  className,
}: ProgressCircleProps) => {
  const isDeterminate = typeof value === "number";
  const clamped = isDeterminate ? clampProgress(value, max) : null;
  const spec = SIZE_MAP[size];
  const stroke = strokeWidth ?? spec.stroke;
  const radius = Math.max(1, CENTER - stroke / 2);
  const { circumference, offset } = circleStroke(clamped ? clamped.percent : 28, radius);

  return (
    <Progress.Root
      value={clamped ? clamped.value : null}
      min={0}
      max={clamped ? clamped.max : 100}
      aria-label={label}
      aria-valuetext={valueText}
      className={cn("relative inline-flex shrink-0 items-center justify-center", spec.box, className)}
    >
      <svg
        viewBox={`0 0 ${String(VIEWBOX)} ${String(VIEWBOX)}`}
        fill="none"
        aria-hidden="true"
        className={cn("size-full", clamped ? "-rotate-90" : "animate-spin motion-reduce:animate-none")}
      >
        <circle cx={CENTER} cy={CENTER} r={radius} strokeWidth={stroke} className={trackVariants({ tone })} />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={radius}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn(indicatorVariants({ tone }), !clamped && "motion-reduce:opacity-60")}
        />
      </svg>
      {children !== undefined ? (
        <span
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center justify-center font-semibold text-fg tabular-nums",
            spec.text,
          )}
        >
          {children}
        </span>
      ) : null}
    </Progress.Root>
  );
};
