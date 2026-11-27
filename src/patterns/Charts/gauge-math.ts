/**
 * What a gauge needs to know, as pure functions so they are tested in Node: where a value stands in its range, and
 * which colour band it is in.
 */

/** A colour for the values up to and including `upTo`, from the bands before it. */
export interface GaugeBand {
  /** The band covers values up to and including this one. */
  upTo: number;
  /** A CSS colour or variable. */
  color: string;
}

/** The value held inside the range. A value that is not a number counts as the minimum. */
export const clampGaugeValue = (value: number, min: number, max: number): number => {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
};

/** How far along the range the value is, from 0 to 1. An empty range (min equal to max) is 0. */
export const gaugeFraction = (value: number, min: number, max: number): number => {
  if (max <= min) return 0;
  return (clampGaugeValue(value, min, max) - min) / (max - min);
};

/**
 * The colour of the band the value is in: the first whose `upTo` is at least the value, else the last band (a
 * value past every band takes the last colour). `undefined` when there are no bands.
 */
export const gaugeBandColor = (value: number, bands: readonly GaugeBand[]): string | undefined => {
  if (bands.length === 0) return undefined;
  const sorted = [...bands].sort((a, b) => a.upTo - b.upTo);
  return (sorted.find((band) => value <= band.upTo) ?? sorted[sorted.length - 1])?.color;
};
