"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cva } from "class-variance-authority";
import { getPageItems } from "./page-items";

/**
 * Figma's pagination buttons, 11px on an 8px radius: Prev and Next are
 * `px-2 py-1` text, a page number is a `size-7` square (it grows with a long
 * number), and the current page is the teal fill.
 */
const paginationButtonVariants = cva(
  [
    "inline-flex items-center justify-center rounded-md border-0 text-tiny transition-colors duration-150 ease-standard",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
    // Previous and Next at an end are `aria-disabled`, not `disabled`, so the one that has the focus keeps it.
    "aria-disabled:cursor-not-allowed aria-disabled:text-fg-disabled",
  ],
  {
    variants: {
      kind: {
        step: "gap-1 px-2 py-1",
        page: "h-7 min-w-7 px-1 font-semibold",
      },
      current: { true: "", false: "" },
    },
    compoundVariants: [
      { kind: "step", className: "bg-transparent text-fg-secondary not-aria-disabled:hover:bg-subtle" },
      { kind: "page", current: true, className: "bg-primary text-on-primary" },
      {
        kind: "page",
        current: false,
        className: "bg-transparent text-fg-secondary hover:bg-subtle",
      },
    ],
    defaultVariants: { kind: "page", current: false },
  },
);

/** The chevron points at the start edge, so it mirrors in right-to-left. */
const CHEVRON = "size-3.5 rtl:-scale-x-100";

/** The texts of the pagination bar. The design system has no i18n, so the caller supplies them. */
export interface PaginationLabels {
  /** Accessible name of the bar, e.g. "Pagination". */
  navigation: string;
  previous: string;
  next: string;
  /** Accessible name of the page-size select, e.g. "Rows per page". */
  pageSize: string;
  /** The page button's accessible name, e.g. `Page ${page}`. */
  page: (page: number) => string;
  /** The range in view, e.g. `Showing ${from}–${to} of ${total}`. */
  summary: (range: { from: number; to: number; total: number }) => string;
}

interface PaginationProps {
  /** The current page, counting from 1. */
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  /** With `pageSizeOptions`, shows a page-size select. */
  onPageSizeChange?: ((pageSize: number) => void) | undefined;
  pageSizeOptions?: readonly number[] | undefined;
  labels: PaginationLabels;
}

/** Previous, page numbers, next, a page-size select and a "Showing 1–20 of 250" summary. */
export const Pagination = ({
  page,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions,
  labels,
}: PaginationProps) => {
  // Inputs often come from a URL or an API: a NaN or fractional page, a page size of 0 or less, or a negative
  // total would otherwise give "Showing NaN–NaN" or an endless "Next".
  const size = Number.isFinite(pageSize) && pageSize >= 1 ? Math.floor(pageSize) : 1;
  const total = Number.isFinite(totalItems) && totalItems > 0 ? Math.floor(totalItems) : 0;
  const pageCount = Math.max(1, Math.ceil(total / size));
  const current = Math.min(Math.max(Number.isFinite(page) ? Math.trunc(page) : 1, 1), pageCount);
  const from = total === 0 ? 0 : (current - 1) * size + 1;
  const to = Math.min(current * size, total);
  const isFirst = current <= 1;
  const isLast = current >= pageCount;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-4 py-3 text-tiny text-fg-secondary">
      <div className="flex items-center gap-2">
        {onPageSizeChange && pageSizeOptions ? (
          <select
            className="cursor-pointer rounded-md border border-line bg-surface px-2 py-1 text-tiny text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            aria-label={labels.pageSize}
            value={pageSize}
            onChange={(event) => {
              onPageSizeChange(Number(event.target.value));
            }}
          >
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        ) : null}
        <span aria-live="polite">{labels.summary({ from, to, total })}</span>
      </div>

      <nav aria-label={labels.navigation} className="flex items-center gap-1">
        <button
          type="button"
          className={paginationButtonVariants({ kind: "step" })}
          aria-disabled={isFirst || undefined}
          onClick={() => {
            if (!isFirst) onPageChange(current - 1);
          }}
        >
          <ChevronLeft aria-hidden="true" className={CHEVRON} />
          {labels.previous}
        </button>
        {getPageItems(current, pageCount).map((item) =>
          item.type === "gap" ? (
            <span key={item.key} aria-hidden="true" className="px-1">
              …
            </span>
          ) : (
            <button
              key={item.page}
              type="button"
              className={paginationButtonVariants({ kind: "page", current: item.page === current })}
              aria-label={labels.page(item.page)}
              aria-current={item.page === current ? "page" : undefined}
              onClick={() => {
                onPageChange(item.page);
              }}
            >
              {item.page}
            </button>
          ),
        )}
        <button
          type="button"
          className={paginationButtonVariants({ kind: "step" })}
          aria-disabled={isLast || undefined}
          onClick={() => {
            if (!isLast) onPageChange(current + 1);
          }}
        >
          {labels.next}
          <ChevronRight aria-hidden="true" className={CHEVRON} />
        </button>
      </nav>
    </div>
  );
};
