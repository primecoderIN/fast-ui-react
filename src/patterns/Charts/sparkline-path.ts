/**
 * The shape of a sparkline, in a 100 by 100 box with the origin at the top left. Pure functions, so they are tested
 * in Node. The values are spread evenly along the width, and the smallest sits on the bottom edge, the largest on
 * the top; a line that never changes runs through the middle.
 */

/** The points of the line, as [x, y] pairs. Fewer than two values give a flat line across the box. */
export const sparklinePoints = (values: readonly number[]): [number, number][] => {
  const finite = values.filter((value) => Number.isFinite(value));
  if (finite.length === 0) return [];
  if (finite.length === 1)
    return [
      [0, 50],
      [100, 50],
    ];
  const min = Math.min(...finite);
  const max = Math.max(...finite);
  const span = max - min;
  return finite.map((value, index) => [
    (index / (finite.length - 1)) * 100,
    // The top edge is 0, so a larger value is a smaller y; a flat series goes through the middle.
    span === 0 ? 50 : 100 - ((value - min) / span) * 100,
  ]);
};

const write = (n: number): string => String(Math.round(n * 100) / 100);

/** The line as an SVG path: "M0 100 L50 0 L100 50". Empty for no values. */
export const sparklinePath = (values: readonly number[]): string =>
  sparklinePoints(values)
    .map(([x, y], index) => `${index === 0 ? "M" : "L"}${write(x)} ${write(y)}`)
    .join(" ");

/** The same line closed down to the bottom edge, to fill under it. Empty for no values. */
export const sparklineAreaPath = (values: readonly number[]): string => {
  const line = sparklinePath(values);
  return line === "" ? "" : `${line} L100 100 L0 100 Z`;
};
