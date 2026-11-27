"use client";

import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

export interface DescriptionListItem {
  /** What the value is: "Status", "Created". */
  term: string;
  /** The value. Text, or any content (a StatusBadge, a link). */
  description: ReactNode;
}

export interface DescriptionListProps {
  items: readonly DescriptionListItem[];
  /** "stacked" (default) puts the term over its value; "horizontal" puts the terms in a column beside the values. */
  layout?: "stacked" | "horizontal" | undefined;
  /** A rule between the pairs. */
  dividers?: boolean | undefined;
  className?: string | undefined;
}

/**
 * The details of one record as term and value pairs: an order's status, date and total. It is a `<dl>`, so a screen
 * reader announces each value with its term. For a table of many records, see DataTable.
 */
export const DescriptionList = ({ items, layout = "stacked", dividers = false, className }: DescriptionListProps) => (
  <dl className={cn("m-0 flex flex-col", className)}>
    {items.map((item, index) => (
      <div
        // Two pairs can share a term (two "Note" lines), so the position keeps the keys apart.
        key={`${item.term}-${String(index)}`}
        className={cn(
          "grid gap-x-6 gap-y-0.5 py-2.5",
          layout === "horizontal" ? "grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-baseline" : "grid-cols-1",
          dividers && "border-b border-line last:border-b-0",
        )}
      >
        <dt className="text-caption font-medium text-fg-secondary">{item.term}</dt>
        <dd className="m-0 min-w-0 text-body-sm text-fg">{item.description}</dd>
      </div>
    ))}
  </dl>
);
