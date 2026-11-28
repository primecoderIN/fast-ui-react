"use client";

import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";

/** Figma's loading bars are `h-3` pills in the border grey, pulsing. */
const skeletonItemVariants = cva("block animate-pulse rounded-pill bg-line", {
  variants: {
    size: { 12: "h-3", 16: "h-4" },
  },
  defaultVariants: { size: 12 },
});

/** What SkeletonCard takes, and what SkeletonText and SkeletonTable add to. */
export interface SkeletonProps {
  /** What is loading, for assistive technology, e.g. "Loading results". */
  label: string;
}

export interface SkeletonItemProps {
  /** The bar's height in pixels: 12 (default) for a line of text, 16 for a heading. */
  size?: 12 | 16 | undefined;
  /** The bar's width as a CSS length, e.g. "60%". Without it the bar is as wide as its container. */
  width?: string | undefined;
  /** Classes for the bar, e.g. `flex-1` in a row. */
  className?: string | undefined;
}

export interface SkeletonTextProps extends SkeletonProps {
  /** How many lines; the last is shorter, as a paragraph's is. Default 3. */
  lines?: number | undefined;
}

export interface SkeletonTableProps extends SkeletonProps {
  /** How many rows. Default 5. */
  rows?: number | undefined;
  /** How many columns in each row. Default 4. */
  columns?: number | undefined;
}

/** One placeholder bar. Decorative: the region around it carries the label. */
export const SkeletonItem = ({ size = 12, width, className }: SkeletonItemProps) => (
  <span
    aria-hidden="true"
    className={cn(skeletonItemVariants({ size }), className)}
    // A caller-chosen width, such as "60%", cannot be a class.
    style={width ? { width } : undefined}
  />
);

/** Placeholder lines for text that has not arrived. */
export const SkeletonText = ({ label, lines = 3 }: SkeletonTextProps) => (
  <div role="progressbar" aria-busy="true" aria-label={label} className="flex flex-col gap-2">
    {Array.from({ length: lines }, (_, index) => (
      // The last line is shorter, as a paragraph's is.
      <SkeletonItem key={index} width={index === lines - 1 && lines > 1 ? "60%" : "100%"} />
    ))}
  </div>
);

/** Placeholder for a card: a heading line and two lines of text. */
export const SkeletonCard = ({ label }: SkeletonProps) => (
  <div
    role="progressbar"
    aria-busy="true"
    aria-label={label}
    className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4"
  >
    <SkeletonItem size={16} width="50%" />
    <SkeletonItem width="100%" />
    <SkeletonItem width="70%" />
  </div>
);

/** Placeholder rows for a table that is loading. */
export const SkeletonTable = ({ label, rows = 5, columns = 4 }: SkeletonTableProps) => (
  <div role="progressbar" aria-busy="true" aria-label={label} className="flex flex-col gap-3 p-4">
    {Array.from({ length: rows }, (_row, row) => (
      <div key={row} className="flex gap-3">
        {Array.from({ length: columns }, (_col, column) => (
          <SkeletonItem key={column} className="flex-1" />
        ))}
      </div>
    ))}
  </div>
);
