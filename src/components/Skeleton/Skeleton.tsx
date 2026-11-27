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

interface SkeletonProps {
  /** What is loading, for assistive technology, e.g. "Loading results". */
  label: string;
}

/** One placeholder bar. Decorative: the region around it carries the label. */
export const SkeletonItem = ({
  size = 12,
  width,
  className,
}: {
  size?: 12 | 16;
  width?: string;
  className?: string;
}) => (
  <span
    aria-hidden="true"
    className={cn(skeletonItemVariants({ size }), className)}
    // A caller-chosen width, such as "60%", cannot be a class.
    style={width ? { width } : undefined}
  />
);

/** Placeholder lines for text that has not arrived. */
export const SkeletonText = ({ label, lines = 3 }: SkeletonProps & { lines?: number }) => (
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
export const SkeletonTable = ({
  label,
  rows = 5,
  columns = 4,
}: SkeletonProps & { rows?: number; columns?: number }) => (
  <div role="progressbar" aria-busy="true" aria-label={label} className="flex flex-col gap-3 p-4">
    {Array.from({ length: rows }, (_, row) => (
      <div key={row} className="flex gap-3">
        {Array.from({ length: columns }, (_, column) => (
          <SkeletonItem key={column} className="flex-1" />
        ))}
      </div>
    ))}
  </div>
);
