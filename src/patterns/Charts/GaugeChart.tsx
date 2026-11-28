"use client";

import type { ReactNode } from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { cn } from "../../utils/cn";
import { clampGaugeValue, gaugeBandColor, gaugeFraction, type GaugeBand } from "./gauge-math";

export type { GaugeBand } from "./gauge-math";

export interface GaugeChartProps {
  /**
   * The value to show. A value outside the range is drawn at the nearer end, and the meter's value
   * (`aria-valuenow`) is held in the range too (a value that is not a number counts as the minimum), while its text
   * (`aria-valuetext`) still says the value as it is.
   */
  value: number;
  /** The least the gauge can show. Default 0. */
  min?: number | undefined;
  /** The most the gauge can show. Default 100. */
  max?: number | undefined;
  /**
   * What it measures, e.g. "CPU load". It names the gauge for a screen reader, which hears it as a meter with its
   * value, minimum and maximum.
   */
  "aria-label": string;
  /** Writes a number: in the middle of the gauge, at its ends and in what a screen reader hears. `(n) => `${n}%``. */
  formatValue?: ((value: number) => string) | undefined;
  /**
   * Colours by value, from the lowest: `[{ upTo: 60, color: "var(--fast-tone-success-solid)" }, ...]`. The arc takes
   * the colour of the band the value is in, so it turns amber and then red as the value climbs.
   */
  bands?: readonly GaugeBand[] | undefined;
  /** The arc's colour when there are no bands: a CSS colour or variable. The first chart token if omitted. */
  color?: string | undefined;
  /** Under the value, in the middle: what it is, e.g. "CPU load". Hidden from a screen reader, which has `aria-label`. */
  label?: ReactNode | undefined;
  /** Show the minimum and the maximum under the ends of the arc. */
  showRange?: boolean | undefined;
  /** The width in pixels; the height is a little over half. Default 200. */
  size?: number | undefined;
  /** Extra classes for the gauge. Merged last. */
  className?: string | undefined;
}

// A half circle in a 200 by 112 box: from the left end through the top to the right end, 80 from its centre.
const ARC = "M 20 100 A 80 80 0 0 1 180 100";

/**
 * A dial with a half circle for the arc: where one value stands between a minimum and a maximum (load, quota used,
 * a score). It is a `role="meter"`, so a screen reader hears the name, the value and the range, and the arc is
 * drawn by the eye only. The colour can follow bands, so a value turns from green to red as it climbs. The arc
 * always fills from the left, like any dial, whatever the page's direction. It is a plain SVG.
 */
export const GaugeChart = ({
  value,
  min = 0,
  max = 100,
  "aria-label": ariaLabel,
  formatValue,
  bands,
  color,
  label,
  showRange = false,
  size = 200,
  className,
}: GaugeChartProps) => {
  // The arc fills from the left whatever the page's direction, but the words under it are in the page's.
  const direction = useDirection();
  const write = (n: number) => (formatValue ? formatValue(n) : String(n));
  const fraction = gaugeFraction(value, min, max);
  const held = clampGaugeValue(value, min, max);
  const stroke = (bands ? gaugeBandColor(held, bands) : undefined) ?? color ?? "var(--fast-chart-1)";

  return (
    <div
      role="meter"
      aria-label={ariaLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      // A meter's value must lie in its range; the text says the value as it is (130% of a 100% quota).
      aria-valuenow={held}
      aria-valuetext={write(value)}
      dir="ltr"
      className={cn("relative inline-flex flex-col items-center", className)}
      style={{ width: size }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 200 112"
        width={size}
        height={(size * 112) / 200}
        className="block overflow-visible"
      >
        <path d={ARC} fill="none" stroke="var(--fast-chart-grid)" strokeWidth={16} strokeLinecap="round" />
        {/* pathLength makes the dash a percentage of the arc, whatever its drawn length. */}
        <path
          d={ARC}
          fill="none"
          stroke={stroke}
          strokeWidth={16}
          strokeLinecap="round"
          pathLength={100}
          // A zero-length dash with a round cap would still draw a dot: the empty gauge draws none.
          strokeDasharray={`${String(fraction * 100)} 100`}
          style={{ display: fraction === 0 ? "none" : undefined }}
          className="transition-[stroke-dasharray,stroke] duration-400 ease-standard motion-reduce:transition-none"
        />
      </svg>
      <div aria-hidden="true" dir={direction} className="absolute inset-x-0 bottom-0 flex flex-col items-center">
        <span className="text-h3 leading-[1.1] font-semibold text-fg tabular-nums">{write(value)}</span>
        {label ? <span className="text-caption text-fg-secondary">{label}</span> : null}
      </div>
      {showRange ? (
        // The minimum stays under the left end and the maximum under the right, as the arc runs; each is written in
        // the page's direction.
        <div
          aria-hidden="true"
          className="mt-1 flex w-full justify-between px-0.5 text-caption text-fg-secondary tabular-nums"
        >
          <span dir={direction}>{write(min)}</span>
          <span dir={direction}>{write(max)}</span>
        </div>
      ) : null}
    </div>
  );
};
