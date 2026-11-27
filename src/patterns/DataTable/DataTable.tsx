"use client";

import { Fragment, type KeyboardEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { CheckboxBox } from "../../components/Checkbox/CheckboxBox";
import { SkeletonItem } from "../../components/Skeleton/Skeleton";
import { cn } from "../../utils/cn";

type RowId = string | number;
type SortDirection = "ascending" | "descending";
type CellAlign = "start" | "center" | "end";

/*
 * Figma's table: a 46px header band in the cool grey with 13px semibold titles
 * between two hairlines, 62px rows of 13px text, 20px of padding in every cell,
 * a faint rule under each row and a breath of teal under the pointer.
 */
const ALIGN: Record<CellAlign, string> = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
};

// The header's hairlines are inset shadows, not borders: a collapsed border is
// left behind when a sticky header cell scrolls, a shadow travels with it.
const HEADER_CELL =
  "h-11.5 bg-muted px-5 text-body-sm font-semibold tracking-[0.02em] whitespace-nowrap text-fg-body shadow-[inset_0_1px_0_var(--fast-line),inset_0_-1px_0_var(--fast-line)]";
const CELL = "h-15.5 px-5 text-body-sm font-normal text-fg-body";
/** The checkbox column: 20px of air on each side of the 17px box. */
const SELECT_CELL = "w-14.25";
const ROW = "border-b border-line-subtle transition-colors duration-150 last:border-0";

/** Stands in for the rows of a windowed list that are out of view. */
const SpacerRow = ({ height }: { height: number }) => (
  <tr aria-hidden="true" style={{ height }}>
    <td colSpan={100} className="p-0" />
  </tr>
);

export interface DataTableColumn<TRow> {
  id: string;
  header: string;
  cell: (row: TRow) => ReactNode;
  /** Makes the header a button that calls `onSortChange` with this column's id. */
  sortable?: boolean;
  /** Where the column's content sits in its cell. Numbers read best at the end. */
  align?: CellAlign;
  /** A share of the table's width, e.g. "23%", for a layout that should not shift with the data. */
  width?: string;
  /** Extra classes for the column's body cells, e.g. `max-w-90 truncate` for a long description. */
  cellClassName?: string;
}

export interface DataTableSort {
  columnId: string;
  direction: SortDirection;
}

export interface DataTableSelection<TRow> {
  selectedIds: ReadonlySet<RowId>;
  onSelectionChange: (selectedIds: ReadonlySet<RowId>) => void;
  /** Accessible names. The design system has no i18n, so the caller supplies them. */
  labels: {
    selectAll: string;
    selectRow: (row: TRow) => string;
  };
}

/** Rows that open a panel under themselves, as Figma's charge-card rows do. */
export interface DataTableExpansion<TRow> {
  isExpanded: (row: TRow) => boolean;
  /** The panel, drawn in a full-width cell under the row while it is expanded. */
  render: (row: TRow) => ReactNode;
}

interface DataTableProps<TRow> {
  columns: readonly DataTableColumn<TRow>[];
  rows: readonly TRow[];
  getRowId: (row: TRow) => RowId;
  /** Makes rows clickable and keyboard-activatable (Enter or Space). */
  onRowActivate?: (row: TRow) => void;
  /** Accessible name of the table. */
  "aria-label": string;
  /** The column the rows are sorted by, shown on its header. Sorting itself is the caller's. */
  sort?: DataTableSort;
  onSortChange?: (columnId: string) => void;
  /** Adds a checkbox column. Selected ids may include rows on other pages. */
  selection?: DataTableSelection<TRow>;
  /** Lets rows expand inline. The caller owns which rows are open and how they toggle. */
  expansion?: DataTableExpansion<TRow>;
  /** Shows placeholder rows in place of `rows`. */
  isLoading?: boolean;
  /** How many placeholder rows to show while loading. */
  loadingRows?: number;
  /** Shown under the header when there are no rows. */
  emptyState?: ReactNode;
  /** Keep the header in view while the rows scroll inside a bounded container. */
  stickyHeader?: boolean;
  /** Extra classes for a row's `tr`, e.g. a tint for the rows of one kind. Merged last, so it can override the defaults. */
  rowClassName?: (row: TRow) => string | undefined;
  /**
   * For a windowed list: `rows` is only the part in view, and these are the heights, in
   * pixels, of the rows left out above and below it. They are drawn as empty rows, so
   * the scroll bar is as long as the whole list would be.
   */
  virtualPadding?: { top: number; bottom: number };
}

/**
 * An edge-to-edge table. When rows are activatable, a
 * click is ignored while the user has text selected, so copying a cell's text
 * does not navigate away.
 */
export const DataTable = <TRow,>({
  columns,
  rows,
  getRowId,
  onRowActivate,
  "aria-label": ariaLabel,
  sort,
  onSortChange,
  selection,
  expansion,
  isLoading = false,
  loadingRows = 5,
  emptyState,
  stickyHeader = false,
  rowClassName,
  virtualPadding,
}: DataTableProps<TRow>) => {
  const headerCell = cn(HEADER_CELL, stickyHeader && "sticky top-0 z-3");

  const handleKeyDown = (event: KeyboardEvent, row: TRow) => {
    // A key pressed in a control inside the row (a checkbox, a link) is that control's.
    if (event.target !== event.currentTarget) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onRowActivate?.(row);
  };

  const rowIds = rows.map(getRowId);
  const selectedIds = selection?.selectedIds;
  const isAllSelected = rowIds.length > 0 && rowIds.every((id) => selectedIds?.has(id) === true);
  const isSomeSelected = rowIds.some((id) => selectedIds?.has(id) === true);

  const toggleAll = () => {
    if (!selection) return;
    const next = new Set(selection.selectedIds);
    rowIds.forEach((id) => {
      if (isAllSelected) next.delete(id);
      else next.add(id);
    });
    selection.onSelectionChange(next);
  };

  const toggleRow = (id: RowId) => {
    if (!selection) return;
    const next = new Set(selection.selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    selection.onSelectionChange(next);
  };

  const showEmptyState = !isLoading && rows.length === 0 && emptyState !== undefined;

  return (
    <>
      <table
        aria-label={ariaLabel}
        aria-busy={isLoading || undefined}
        className="w-full border-collapse text-body-sm text-fg-body"
      >
        <thead>
          <tr>
            {selection ? (
              <th scope="col" className={cn(headerCell, "text-start", SELECT_CELL)}>
                <CheckboxBox
                  aria-label={selection.labels.selectAll}
                  checked={isAllSelected}
                  indeterminate={!isAllSelected && isSomeSelected}
                  onCheckedChange={toggleAll}
                />
              </th>
            ) : null}
            {columns.map((column) => {
              const sortDirection = sort?.columnId === column.id ? sort.direction : undefined;

              return (
                <th
                  key={column.id}
                  scope="col"
                  className={cn(headerCell, ALIGN[column.align ?? "start"])}
                  // A caller-chosen share of the width cannot be a class.
                  style={column.width ? { width: column.width } : undefined}
                  {...(column.sortable ? { "aria-sort": sortDirection ?? "none" } : {})}
                >
                  {column.sortable ? (
                    <button
                      type="button"
                      className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-inherit transition-colors duration-150 ease-standard hover:text-fg [&>svg]:size-3.5"
                      onClick={() => {
                        onSortChange?.(column.id);
                      }}
                    >
                      {column.header}
                      {sortDirection === "ascending" ? (
                        <ArrowUp aria-hidden="true" />
                      ) : sortDirection === "descending" ? (
                        <ArrowDown aria-hidden="true" />
                      ) : (
                        // Idle: only a hint that the column can be sorted.
                        <ChevronsUpDown aria-hidden="true" className="text-line-strong" />
                      )}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {virtualPadding && virtualPadding.top > 0 ? <SpacerRow height={virtualPadding.top} /> : null}
          {isLoading
            ? Array.from({ length: loadingRows }, (_, index) => (
                <tr key={index} className={ROW}>
                  {selection ? <td className={cn(CELL, "text-start", SELECT_CELL)} /> : null}
                  {columns.map((column) => (
                    <td key={column.id} className={cn(CELL, "text-start")}>
                      <SkeletonItem />
                    </td>
                  ))}
                </tr>
              ))
            : rows.map((row, index) => {
                const id = rowIds[index] ?? getRowId(row);
                const isSelected = selectedIds?.has(id) === true;
                const isExpanded = expansion?.isExpanded(row) === true;

                return (
                  <Fragment key={id}>
                  <tr
                    aria-selected={selection ? isSelected : undefined}
                    className={cn(
                      ROW,
                      "not-data-selected:hover:bg-surface-hover data-activatable:cursor-pointer",
                      "data-selected:bg-selected data-expanded:bg-primary-pale",
                      // An outline, not a ring: a box-shadow does not draw on a table row.
                      "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                      rowClassName?.(row),
                    )}
                    data-activatable={onRowActivate ? "" : undefined}
                    data-selected={isSelected || undefined}
                    data-expanded={isExpanded || undefined}
                    {...(onRowActivate
                      ? {
                          tabIndex: 0,
                          onClick: () => {
                            if (window.getSelection()?.toString()) return;
                            onRowActivate(row);
                          },
                          onKeyDown: (event: KeyboardEvent) => {
                            handleKeyDown(event, row);
                          },
                        }
                      : {})}
                  >
                    {selection ? (
                      <td className={cn(CELL, "text-start", SELECT_CELL)}>
                        <CheckboxBox
                          aria-label={selection.labels.selectRow(row)}
                          checked={isSelected}
                          // Selecting a row is not activating it.
                          stopClickPropagation
                          onCheckedChange={() => {
                            toggleRow(id);
                          }}
                        />
                      </td>
                    ) : null}
                    {columns.map((column) => (
                      <td
                        key={column.id}
                        className={cn(CELL, ALIGN[column.align ?? "start"], column.cellClassName)}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                  {isExpanded ? (
                    <tr className={cn(ROW, "bg-primary-pale")}>
                      <td colSpan={columns.length + (selection ? 1 : 0)} className="px-4.5 pb-4">
                        {expansion.render(row)}
                      </td>
                    </tr>
                  ) : null}
                  </Fragment>
                );
              })}
          {virtualPadding && virtualPadding.bottom > 0 ? <SpacerRow height={virtualPadding.bottom} /> : null}
        </tbody>
      </table>
      {showEmptyState ? emptyState : null}
    </>
  );
};
