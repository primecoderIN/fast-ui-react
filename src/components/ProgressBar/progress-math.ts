/**
 * Pure geometry and range maths shared by ProgressBar and ProgressCircle.
 * Kept free of React so unit tests can cover boundary values directly.
 */

export interface ClampedProgress {
  /** A finite positive upper bound (falls back to 100 when `max` is not positive or not finite). */
  max: number;
  /** The value clamped to `[0, max]`. */
  value: number;
  /** Completion as a percentage in `[0, 100]`. */
  percent: number;
}

/** Clamps a determinate progress `value` into `[0, max]` and derives its percentage. */
export const clampProgress = (value: number, max = 100): ClampedProgress => {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeValue = Number.isFinite(value) ? Math.min(safeMax, Math.max(0, value)) : 0;
  return {
    max: safeMax,
    value: safeValue,
    percent: (safeValue / safeMax) * 100,
  };
};

export interface CircleStroke {
  /** Total perimeter of the circle (`2 * π * radius`). */
  circumference: number;
  /** Stroke dash offset that leaves `percent` of the perimeter filled. */
  offset: number;
}

/** Computes SVG `strokeDasharray` and `strokeDashoffset` for a circular progress arc. */
export const circleStroke = (percent: number, radius: number): CircleStroke => {
  const safePercent = Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0;
  const safeRadius = Number.isFinite(radius) && radius > 0 ? radius : 0;
  const circumference = 2 * Math.PI * safeRadius;
  return {
    circumference,
    offset: circumference * (1 - safePercent / 100),
  };
};
