/*
 * The scales Stack and Grid take, as the Tailwind classes they stand for. Spelled out in full (not built from the
 * number) so Tailwind finds each class when it scans this package, and the ready-made stylesheet has it.
 */

/** The gap between children: a step of the 4px scale, so 4 is 16px. */
export const GAP = {
  0: "gap-0",
  1: "gap-1",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  5: "gap-5",
  6: "gap-6",
  8: "gap-8",
  10: "gap-10",
  12: "gap-12",
} as const;

export type LayoutGap = keyof typeof GAP;

/** Where children sit across the main direction. */
export const ALIGN = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
} as const;

export type LayoutAlign = keyof typeof ALIGN;

/** Where children sit along the main direction. */
export const JUSTIFY = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
} as const;

export type LayoutJustify = keyof typeof JUSTIFY;

/** The elements a layout component may be. A landmark or a list where it is one, `div` otherwise. */
export type LayoutElement =
  "div" | "section" | "article" | "aside" | "header" | "footer" | "main" | "nav" | "ul" | "ol";
