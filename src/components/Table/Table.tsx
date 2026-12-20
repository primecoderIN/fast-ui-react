"use client";

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "../../utils/cn";

type CellAlign = "start" | "center" | "end";

const ALIGN: Record<CellAlign, string> = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
};

export interface TableProps extends ComponentPropsWithoutRef<"table"> {
  /** Compact row height and tighter horizontal cell padding. */
  dense?: boolean | undefined;
  /** Alternates a faint tint on even body rows to help scan wide tables. */
  striped?: boolean | undefined;
  /** Classes for the outer scrolling container. */
  containerClassName?: string | undefined;
  /** Table sections (`TableCaption`, `TableHead`, `TableBody` and optional `TableFooter`). */
  children: ReactNode;
}

/**
 * A semantic HTML table styled with the design system's surface, hairlines and hover state. Wraps the table in a
 * horizontal scroll container so wide columns never overflow the page. For sorting, row selection, expansion and
 * empty/loading states, use DataTable.
 */
export const Table = ({
  dense = false,
  striped = false,
  containerClassName,
  className,
  children,
  ...rest
}: TableProps) => (
  <div
    className={cn("w-full overflow-x-auto rounded-lg border border-line bg-surface shadow-card", containerClassName)}
  >
    <table
      data-dense={dense ? "" : undefined}
      data-striped={striped ? "" : undefined}
      className={cn("group/table w-full border-collapse text-body-sm text-fg-body", className)}
      {...rest}
    >
      {children}
    </table>
  </div>
);

export interface TableHeadProps extends ComponentPropsWithoutRef<"thead"> {
  /** Header rows (`TableRow` with `TableHeaderCell`). */
  children: ReactNode;
}

/** The header band of a `Table`. */
export const TableHead = ({ className, children, ...rest }: TableHeadProps) => (
  <thead className={cn("bg-muted", className)} {...rest}>
    {children}
  </thead>
);

export interface TableBodyProps extends ComponentPropsWithoutRef<"tbody"> {
  /** Body rows (`TableRow` with `TableCell`). */
  children: ReactNode;
}

/** The body rows of a `Table`. */
export const TableBody = ({ className, children, ...rest }: TableBodyProps) => (
  <tbody className={cn("divide-y divide-line-subtle", className)} {...rest}>
    {children}
  </tbody>
);

export interface TableFooterProps extends ComponentPropsWithoutRef<"tfoot"> {
  /** Footer summary rows. */
  children: ReactNode;
}

/** A summary footer band at the bottom of a `Table`. */
export const TableFooter = ({ className, children, ...rest }: TableFooterProps) => (
  <tfoot className={cn("border-t border-line bg-faint font-semibold text-fg", className)} {...rest}>
    {children}
  </tfoot>
);

export interface TableRowProps extends ComponentPropsWithoutRef<"tr"> {
  /** Highlights the row with the selected surface token. */
  selected?: boolean | undefined;
  /** Cells inside the row (`TableHeaderCell` or `TableCell`). */
  children: ReactNode;
}

/** One row of a `Table`. */
export const TableRow = ({ selected = false, className, children, ...rest }: TableRowProps) => (
  <tr
    data-selected={selected ? "" : undefined}
    className={cn(
      "transition-colors duration-150",
      "in-[tbody]:hover:bg-surface-hover",
      "group-data-striped/table:in-[tbody]:even:bg-faint",
      "data-selected:bg-selected data-selected:hover:bg-selected",
      className,
    )}
    {...rest}
  >
    {children}
  </tr>
);

export interface TableHeaderCellProps extends Omit<ComponentPropsWithoutRef<"th">, "align"> {
  /** Logical text alignment within the cell. Numbers read best at `"end"`. */
  align?: CellAlign | undefined;
  /** Column or row heading content. */
  children: ReactNode;
}

/** A header cell (`<th>`) of a `Table`, defaulting to `scope="col"`. */
export const TableHeaderCell = ({
  align = "start",
  scope = "col",
  className,
  children,
  ...rest
}: TableHeaderCellProps) => (
  <th
    scope={scope}
    className={cn(
      "border-b border-line px-5 py-3 text-body-sm font-semibold tracking-[0.02em] whitespace-nowrap text-fg-body",
      "group-data-dense/table:px-3.5 group-data-dense/table:py-2",
      ALIGN[align],
      className,
    )}
    {...rest}
  >
    {children}
  </th>
);

export interface TableCellProps extends Omit<ComponentPropsWithoutRef<"td">, "align"> {
  /** Logical text alignment within the cell. Numbers read best at `"end"`. */
  align?: CellAlign | undefined;
  /** Cell content. */
  children: ReactNode;
}

/** A data cell (`<td>`) of a `Table`. */
export const TableCell = ({ align = "start", className, children, ...rest }: TableCellProps) => (
  <td
    className={cn(
      "px-5 py-3.5 align-middle text-body-sm font-normal text-fg-body",
      "group-data-dense/table:px-3.5 group-data-dense/table:py-2",
      ALIGN[align],
      className,
    )}
    {...rest}
  >
    {children}
  </td>
);

export interface TableCaptionProps extends ComponentPropsWithoutRef<"caption"> {
  /** Keeps the caption for assistive technology only while hiding it visually. */
  visuallyHidden?: boolean | undefined;
  /** Caption text naming the table. */
  children: ReactNode;
}

/** The caption naming a `Table`. */
export const TableCaption = ({ visuallyHidden = false, className, children, ...rest }: TableCaptionProps) => (
  <caption
    className={cn(
      visuallyHidden
        ? "sr-only"
        : "caption-bottom border-t border-line-subtle px-5 py-2.5 text-start text-caption text-fg-secondary",
      className,
    )}
    {...rest}
  >
    {children}
  </caption>
);
