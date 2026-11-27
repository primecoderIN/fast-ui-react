import { describe, expect, it } from "vitest";
import { clampGaugeValue, gaugeBandColor, gaugeFraction } from "../../src/patterns/Charts/gauge-math";

describe("clampGaugeValue", () => {
  it("holds a value inside the range", () => {
    expect(clampGaugeValue(50, 0, 100)).toBe(50);
    expect(clampGaugeValue(-5, 0, 100)).toBe(0);
    expect(clampGaugeValue(120, 0, 100)).toBe(100);
  });

  it("takes what is not a number for the minimum", () => {
    expect(clampGaugeValue(Number.NaN, 10, 20)).toBe(10);
    expect(clampGaugeValue(Number.POSITIVE_INFINITY, 10, 20)).toBe(10);
  });
});

describe("gaugeFraction", () => {
  it("says how far along the range the value is", () => {
    expect(gaugeFraction(0, 0, 100)).toBe(0);
    expect(gaugeFraction(25, 0, 100)).toBe(0.25);
    expect(gaugeFraction(100, 0, 100)).toBe(1);
  });

  it("works from a minimum that is not zero, and with negative ranges", () => {
    expect(gaugeFraction(15, 10, 20)).toBe(0.5);
    expect(gaugeFraction(0, -50, 50)).toBe(0.5);
  });

  it("stays between 0 and 1 for a value outside the range", () => {
    expect(gaugeFraction(-10, 0, 100)).toBe(0);
    expect(gaugeFraction(500, 0, 100)).toBe(1);
  });

  it("is 0 for an empty or backwards range", () => {
    expect(gaugeFraction(5, 10, 10)).toBe(0);
    expect(gaugeFraction(5, 10, 0)).toBe(0);
  });
});

describe("gaugeBandColor", () => {
  const bands = [
    { upTo: 60, color: "green" },
    { upTo: 85, color: "amber" },
    { upTo: 100, color: "red" },
  ];

  it("takes the colour of the first band that reaches the value", () => {
    expect(gaugeBandColor(0, bands)).toBe("green");
    expect(gaugeBandColor(60, bands)).toBe("green");
    expect(gaugeBandColor(61, bands)).toBe("amber");
    expect(gaugeBandColor(100, bands)).toBe("red");
  });

  it("takes the last band's colour for a value past every band", () => {
    expect(gaugeBandColor(250, bands)).toBe("red");
  });

  it("does not depend on the order the bands are given in", () => {
    expect(gaugeBandColor(70, [...bands].reverse())).toBe("amber");
  });

  it("has no colour when there are no bands", () => {
    expect(gaugeBandColor(10, [])).toBeUndefined();
  });
});
