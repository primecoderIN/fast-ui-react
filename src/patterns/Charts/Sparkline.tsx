"use client";

import { cn } from "../../utils/cn";
import { sparklineAreaPath, sparklinePath } from "./sparkline-path";

export interface SparklineProps {
  /** The numbers, in order, oldest first. Two or more draw a line; the line is scaled to fit the box. */
  values: readonly number[];
  /**
   * What it says, in words, since the line itself has no numbers: "Sales, last 7 days: rising, 12 percent". A
   * screen reader reads this as the sparkline's name.
   */
  "aria-label": string;
  /** A CSS colour or variable. The first chart token if omitted. */
  color?: string | undefined;
  /** A line (default), or a line with the area under it filled. */
  variant?: "line" | "area" | undefined;
  /** Width in pixels. Default 96. */
  width?: number | undefined;
  /** Height in pixels. Default 32. */
  height?: number | undefined;
  className?: string | undefined;
}

/**
 * A tiny line chart with no axes or labels, to sit in a stat card or a table row and show a trend at a glance.
 * It is a plain SVG, not Recharts, so it costs next to nothing to put in every row. It is an image to a screen
 * reader, named by `aria-label`.
 */
export const Sparkline = ({
  values,
  "aria-label": ariaLabel,
  color,
  variant = "line",
  width = 96,
  height = 32,
  className,
}: SparklineProps) => {
  const stroke = color ?? "var(--fast-chart-1)";

  return (
    <svg
      role="img"
      aria-label={ariaLabel}
      width={width}
      height={height}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      // The line keeps the same thickness however the box is stretched.
      className={cn("inline-block shrink-0 overflow-visible", className)}
    >
      {variant === "area" ? (
        <path d={sparklineAreaPath(values)} fill={stroke} fillOpacity={0.18} stroke="none" />
      ) : null}
      <path
        d={sparklinePath(values)}
        fill="none"
        stroke={stroke}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
};
