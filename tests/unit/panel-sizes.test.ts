import { describe, expect, it } from "vitest";
import {
  dividerRange,
  normalizeSizes,
  reconcileSizes,
  resizeSizes,
  sameIds,
} from "../../src/patterns/ResizablePanels/panel-sizes";

const sum = (sizes: readonly number[]) => sizes.reduce((total, size) => total + size, 0);

describe("normalizeSizes", () => {
  it("splits equally when none is given", () => {
    expect(normalizeSizes(4)).toEqual([25, 25, 25, 25]);
  });

  it("keeps sizes that already add up to 100", () => {
    expect(normalizeSizes(3, [20, 30, 50])).toEqual([20, 30, 50]);
  });

  it("scales sizes that do not add up to 100", () => {
    const sizes = normalizeSizes(2, [1, 3]);
    expect(sizes[0]).toBeCloseTo(25);
    expect(sizes[1]).toBeCloseTo(75);
  });

  it("gives a missing size an equal share of what is left", () => {
    expect(normalizeSizes(3, [40, undefined, undefined])).toEqual([40, 30, 30]);
  });

  it("treats a size of zero or less as missing", () => {
    expect(normalizeSizes(2, [0, 50])).toEqual([50, 50]);
  });

  it("always adds up to 100", () => {
    expect(sum(normalizeSizes(5, [10, 10, undefined]))).toBeCloseTo(100);
    expect(sum(normalizeSizes(3, [70, 70, 70]))).toBeCloseTo(100);
  });
});

describe("resizeSizes", () => {
  it("moves the divider: one panel grows by what the next loses", () => {
    expect(resizeSizes([50, 50], 0, 10, [10, 10])).toEqual([60, 40]);
    expect(resizeSizes([50, 50], 0, -20, [10, 10])).toEqual([30, 70]);
  });

  it("leaves the other panels alone", () => {
    expect(resizeSizes([20, 30, 50], 1, 5, [10, 10, 10])).toEqual([20, 35, 45]);
  });

  it("stops at each panel's minimum", () => {
    expect(resizeSizes([50, 50], 0, 100, [10, 15])).toEqual([85, 15]);
    expect(resizeSizes([50, 50], 0, -100, [10, 15])).toEqual([10, 90]);
  });

  it("keeps the total", () => {
    expect(sum(resizeSizes([20, 30, 50], 0, 7.5, [5, 5, 5]))).toBeCloseTo(100);
  });

  it("does nothing for a divider that does not exist", () => {
    expect(resizeSizes([50, 50], 1, 10, [0, 0])).toEqual([50, 50]);
  });
});

describe("dividerRange", () => {
  it("is what the panel before can be, given the minimum of the one after", () => {
    expect(dividerRange([40, 60], 0, [10, 20])).toEqual({ min: 10, max: 80 });
    expect(dividerRange([20, 30, 50], 1, [5, 10, 5])).toEqual({ min: 10, max: 75 });
  });
});

describe("reconcileSizes", () => {
  const previous = { ids: ["a", "b"], sizes: [30, 70] };

  it("gives an added panel its default size and scales the rest to make room", () => {
    const sizes = reconcileSizes(previous, [{ id: "a" }, { id: "b" }, { id: "c", defaultSize: 25 }]);
    expect(sizes).toHaveLength(3);
    expect(sizes[0]).toBeCloseTo(24);
    expect(sizes[1]).toBeCloseTo(56);
    expect(sizes[2]).toBeCloseTo(20);
  });

  it("gives an added panel with no default size a share", () => {
    const sizes = reconcileSizes(previous, [{ id: "a" }, { id: "b" }, { id: "c" }]);
    expect(sizes).toHaveLength(3);
    expect(sizes[2]).toBeGreaterThan(0);
    expect(sum(sizes)).toBeCloseTo(100);
  });

  it("gives a removed panel's room to those left", () => {
    expect(reconcileSizes({ ids: ["a", "b", "c"], sizes: [20, 30, 50] }, [{ id: "a" }, { id: "c" }])).toEqual([
      (20 / 70) * 100,
      (50 / 70) * 100,
    ]);
  });

  it("keeps each panel's size when the panels are reordered", () => {
    expect(reconcileSizes(previous, [{ id: "b" }, { id: "a" }])).toEqual([70, 30]);
  });
});

describe("sameIds", () => {
  it("is true only for the same ids in the same order", () => {
    expect(sameIds(["a", "b"], [{ id: "a" }, { id: "b" }])).toBe(true);
    expect(sameIds(["a", "b"], [{ id: "b" }, { id: "a" }])).toBe(false);
    expect(sameIds(["a", "b"], [{ id: "a" }])).toBe(false);
    expect(sameIds(["a"], [{ id: "a" }, { id: "b" }])).toBe(false);
  });
});
