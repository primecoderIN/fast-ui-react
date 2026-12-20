import { describe, expect, it } from "vitest";
import { circleStroke, clampProgress } from "../../src/components/ProgressBar/progress-math";

describe("clampProgress", () => {
  it("clamps values into [0, max] and computes percentage", () => {
    expect(clampProgress(50, 100)).toEqual({ value: 50, max: 100, percent: 50 });
    expect(clampProgress(3, 5)).toEqual({ value: 3, max: 5, percent: 60 });
    expect(clampProgress(-10, 100)).toEqual({ value: 0, max: 100, percent: 0 });
    expect(clampProgress(150, 100)).toEqual({ value: 100, max: 100, percent: 100 });
  });

  it("handles non-finite values and non-positive max safely", () => {
    expect(clampProgress(Number.NaN, 100)).toEqual({ value: 0, max: 100, percent: 0 });
    expect(clampProgress(Number.POSITIVE_INFINITY, 100)).toEqual({ value: 0, max: 100, percent: 0 });
    expect(clampProgress(50, 0)).toEqual({ value: 50, max: 100, percent: 50 });
    expect(clampProgress(50, -20)).toEqual({ value: 50, max: 100, percent: 50 });
    expect(clampProgress(25, Number.NaN)).toEqual({ value: 25, max: 100, percent: 25 });
  });
});

describe("circleStroke", () => {
  it("computes circumference and dashoffset for a given percentage and radius", () => {
    const full = circleStroke(100, 20);
    expect(full.circumference).toBeCloseTo(2 * Math.PI * 20, 6);
    expect(full.offset).toBeCloseTo(0, 6);

    const empty = circleStroke(0, 20);
    expect(empty.offset).toBeCloseTo(empty.circumference, 6);

    const half = circleStroke(50, 20);
    expect(half.offset).toBeCloseTo(half.circumference / 2, 6);
  });

  it("clamps out-of-range percentages and guards non-positive radius", () => {
    expect(circleStroke(140, 10).offset).toBeCloseTo(0, 6);
    expect(circleStroke(-20, 10).offset).toBeCloseTo(2 * Math.PI * 10, 6);
    expect(circleStroke(50, 0)).toEqual({ circumference: 0, offset: 0 });
    expect(circleStroke(50, -5)).toEqual({ circumference: 0, offset: 0 });
  });
});
