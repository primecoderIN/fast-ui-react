export type PageItem =
  | { type: "page"; page: number }
  | { type: "gap"; key: string };

/**
 * The page buttons to show: always the first and last page and the current one
 * with a neighbour on each side, with a gap where pages are left out. A gap that
 * would hide a single page shows that page instead.
 *
 *   current 1 of 7  →  1 2 … 7
 *   current 5 of 9  →  1 … 4 5 6 … 9
 *   current 4 of 9  →  1 2 3 4 5 … 9   (the gap would hide only 2, so 2 shows)
 *   current 3 of 9  →  1 2 3 4 … 9
 */
export const getPageItems = (current: number, pageCount: number): PageItem[] => {
  const wanted = [...new Set([1, current - 1, current, current + 1, pageCount])]
    .filter((page) => page >= 1 && page <= pageCount)
    .sort((a, b) => a - b);

  const items: PageItem[] = [];
  wanted.forEach((page, index) => {
    const previous = wanted[index - 1];
    if (previous !== undefined) {
      if (page - previous === 2) items.push({ type: "page", page: previous + 1 });
      else if (page - previous > 2) items.push({ type: "gap", key: `after-${previous}` });
    }
    items.push({ type: "page", page });
  });

  return items;
};
