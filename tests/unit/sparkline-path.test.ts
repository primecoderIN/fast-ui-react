import { describe, expect, it } from "vitest";
import { sparklineAreaPath, sparklinePath, sparklinePoints } from "../../src/patterns/Charts/sparkline-path";

describe("sparklinePoints", () => {
  it("spreads the values along the width, the smallest at the bottom and the largest at the top", () => {
    expect(sparklinePoints([0, 10, 5])).toEqual([
      [0, 100],
      [50, 0],
      [100, 50],
    ]);
  });

  it("puts a series that never changes through the middle", () => {
    expect(sparklinePoints([7, 7, 7])).toEqual([
      [0, 50],
      [50, 50],
      [100, 50],
    ]);
  });

  it("draws a flat line for one value, and nothing for none", () => {
    expect(sparklinePoints([3])).toEqual([
      [0, 50],
      [100, 50],
    ]);
    expect(sparklinePoints([])).toEqual([]);
  });

  it("leaves out what is not a number", () => {
    expect(sparklinePoints([1, Number.NaN, 3])).toEqual([
      [0, 100],
      [100, 0],
    ]);
  });

  it("handles negative values", () => {
    expect(sparklinePoints([-10, 0, 10])).toEqual([
      [0, 100],
      [50, 50],
      [100, 0],
    ]);
  });
});

describe("sparklinePath", () => {
  it("writes the line as an SVG path, with short numbers", () => {
    expect(sparklinePath([0, 10, 5])).toBe("M0 100 L50 0 L100 50");
    expect(sparklinePath([0, 1, 3])).toBe("M0 100 L50 66.67 L100 0");
  });

  it("is empty for no values", () => {
    expect(sparklinePath([])).toBe("");
    expect(sparklineAreaPath([])).toBe("");
  });

  it("closes the area down to the bottom edge", () => {
    expect(sparklineAreaPath([0, 10, 5])).toBe("M0 100 L50 0 L100 50 L100 100 L0 100 Z");
  });
});
