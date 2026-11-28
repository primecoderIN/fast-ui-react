/**
 * The arithmetic of resizable panels, as pure functions so it is tested in Node. Sizes are percentages of the
 * container that add up to 100.
 */

/** Sizes scaled so they add up to 100. Missing or non-positive sizes share what the given ones leave. */
export const normalizeSizes = (count: number, given: readonly (number | undefined)[] = []): number[] => {
  const known = Array.from({ length: count }, (_, index) => {
    const size = given[index];
    return size !== undefined && size > 0 ? size : undefined;
  });
  const used = known.reduce<number>((sum, size) => sum + (size ?? 0), 0);
  const missing = known.filter((size) => size === undefined).length;
  // A missing size gets an equal share of what is left, or of an equal split when nothing is given.
  const share = missing === 0 ? 0 : used >= 100 || used === 0 ? 100 / count : (100 - used) / missing;
  const raw = known.map((size) => size ?? share);
  const total = raw.reduce((sum, size) => sum + size, 0);
  return raw.map((size) => (size / total) * 100);
};

/**
 * Moves the divider after panel `index` by `delta` percent (positive grows that panel and shrinks the next), so the
 * two share what they had, neither going under its minimum. The other panels are untouched.
 */
export const resizeSizes = (
  sizes: readonly number[],
  index: number,
  delta: number,
  minimums: readonly number[],
): number[] => {
  const before = sizes[index];
  const after = sizes[index + 1];
  if (before === undefined || after === undefined) return [...sizes];
  const pair = before + after;
  const least = minimums[index] ?? 0;
  const most = pair - (minimums[index + 1] ?? 0);
  const next = Math.min(Math.max(before + delta, least), Math.max(most, least));
  const result = [...sizes];
  result[index] = next;
  result[index + 1] = pair - next;
  return result;
};

/** The least and the most the panel before a divider can be, for the divider's `aria-valuemin` and `aria-valuemax`. */
export const dividerRange = (
  sizes: readonly number[],
  index: number,
  minimums: readonly number[],
): { min: number; max: number } => {
  const pair = (sizes[index] ?? 0) + (sizes[index + 1] ?? 0);
  return { min: minimums[index] ?? 0, max: pair - (minimums[index + 1] ?? 0) };
};

/**
 * The sizes after the panels changed (one added, one removed): a panel that was there keeps its size, a new one
 * takes its `defaultSize`, or a share when it has none, and the result is scaled to add up to 100 again.
 */
export const reconcileSizes = (
  previous: { ids: readonly string[]; sizes: readonly number[] },
  panels: readonly { id: string; defaultSize?: number | undefined }[],
): number[] =>
  normalizeSizes(
    panels.length,
    panels.map((panel) => {
      const at = previous.ids.indexOf(panel.id);
      return at === -1 ? panel.defaultSize : previous.sizes[at];
    }),
  );

/** Whether the panels are still the ones, in the same order, that `ids` lists. */
export const sameIds = (ids: readonly string[], panels: readonly { id: string }[]): boolean =>
  ids.length === panels.length && panels.every((panel, index) => panel.id === ids[index]);
