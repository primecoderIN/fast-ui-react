"use client";

import { Fragment, useId, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronRight, ChevronsUpDown } from "lucide-react";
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
/** The button that opens a row's panel, at the start of its first cell. */
const DISCLOSURE =
  "me-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 align-middle text-fg-secondary transition-colors duration-150 ease-standard hover:bg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-focus";
/** What a click in a row leaves to the control it lands on. */
const CONTROLS = "a, button, input, select, textarea, label, [role=checkbox], [role=button], [role=link]";

/** Stands in for the rows of a windowed list that are out of view. */
const SpacerRow = ({ height }: { height: number }) => (
  <tr aria-hidden="true" style={{ height }}>
    <td colSpan={100} className="p-0" />
  </tr>
);

export interface DataTableColumn<TRow> {
  /** Identifies the column: its key, and what `sort` and `onSortChange` name. Unique among the columns. */
  id: string;
  /** The column's title in the header, in the user's language. */
  header: string;
  /** What the column shows for a row: text, a number, a badge, a link. */
  cell: (row: TRow) => ReactNode;
  /** Makes the header a button that calls `onSortChange` with this column's id. */
  sortable?: boolean | undefined;
  /** Where the column's content sits in its cell. Numbers read best at the end. */
  align?: CellAlign | undefined;
  /** A share of the table's width, e.g. "23%", for a layout that should not shift with the data. */
  width?: string | undefined;
  /** Extra classes for the column's body cells, e.g. `max-w-90 truncate` for a long description. */
  cellClassName?: string | undefined;
}

export interface DataTableSort {
  /** The `id` of the column the rows are sorted by. */
  columnId: string;
  /** Which way: `ascending` or `descending`. */
  direction: SortDirection;
}

export interface DataTableSelection<TRow> {
  /** The ids (`getRowId`) of the selected rows. */
  selectedIds: ReadonlySet<RowId>;
  /** Called with the ids of the selected rows when a box is ticked or cleared. */
  onSelectionChange: (selectedIds: ReadonlySet<RowId>) => void;
  /** Accessible names. The design system has no i18n, so the caller supplies them. */
  labels: {
    /** The header's box, e.g. "Select all projects". */
    selectAll: string;
    /** A row's box, e.g. `(row) => `Select ${row.name}``. */
    selectRow: (row: TRow) => string;
  };
}

/**
 * Rows that open a panel under themselves, as Figma's charge-card rows do. Each row gets a disclosure button at the
 * start of its first cell (a screen reader hears its name and whether it is open), and a click elsewhere in the row
 * opens or closes it too.
 */
export interface DataTableExpansion<TRow> {
  /** Whether the row's panel is open. The caller keeps which rows are. */
  isExpanded: (row: TRow) => boolean;
  /** Called with the row and whether its panel should now be open, from its button or a click on the row. */
  onExpandedChange: (row: TRow, expanded: boolean) => void;
  /**
   * The accessible name of the row's disclosure button: what it opens, e.g. `(row) => `Details of ${row.name}``.
   * The button itself says whether it is open.
   */
  toggleLabel: (row: TRow) => string;
  /** The panel, drawn in a full-width cell under the row while it is expanded. */
  render: (row: TRow) => ReactNode;
}

export interface DataTableProps<TRow> {
  /** The columns, in order from the start edge. */
  columns: readonly DataTableColumn<TRow>[];
  /** The rows to show, in the order to show them: sorting and paging are the caller's. */
  rows: readonly TRow[];
  /** A row's id, unique among the rows: the React key, and what `selection` holds. */
  getRowId: (row: TRow) => RowId;
  /**
   * Makes rows clickable and keyboard-activatable (Enter or Space): each row becomes a Tab stop. A screen reader
   * hears a row there, not a button, so this is a convenience: give the same action a real control in a cell too,
   * such as a link to the row's page. To open a panel under the row, use `expansion`, which draws its own button.
   */
  onRowActivate?: ((row: TRow) => void) | undefined;
  /** Accessible name of the table. */
  "aria-label": string;
  /** The column the rows are sorted by, shown on its header. Sorting itself is the caller's. */
  sort?: DataTableSort | undefined;
  /** Called with a sortable column's id when its header is pressed; the caller sorts and sets `sort`. */
  onSortChange?: ((columnId: string) => void) | undefined;
  /** Adds a checkbox column. Selected ids may include rows on other pages. */
  selection?: DataTableSelection<TRow> | undefined;
  /** Lets rows expand inline, each with a disclosure button. The caller owns which rows are open. */
  expansion?: DataTableExpansion<TRow> | undefined;
  /** Shows placeholder rows in place of `rows`. */
  isLoading?: boolean | undefined;
  /** How many placeholder rows to show while loading. */
  loadingRows?: number | undefined;
  /** Shown under the header when there are no rows. */
  emptyState?: ReactNode | undefined;
  /** Keep the header in view while the rows scroll inside a bounded container. */
  stickyHeader?: boolean | undefined;
  /** Extra classes for a row's `tr`, e.g. a tint for the rows of one kind. Merged last, so it can override the defaults. */
  rowClassName?: ((row: TRow) => string | undefined) | undefined;
  /**
   * For a windowed list: `rows` is only the part in view, and these are the heights, in
   * pixels, of the rows left out above and below it. They are drawn as empty rows, so
   * the scroll bar is as long as the whole list would be.
   */
  virtualPadding?: { top: number; bottom: number } | undefined;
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
  const idPrefix = useId();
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
                // Built from the table's own id and the row's place: an app's row id may hold spaces.
                const panelId = `${idPrefix}-panel-${String(index)}`;

                const onRowClick = (event: MouseEvent<HTMLTableRowElement>) => {
                  // Copying a cell's text is not a click on the row.
                  if (window.getSelection()?.toString()) return;
                  if (onRowActivate) {
                    onRowActivate(row);
                    return;
                  }
                  // Without activation, a click on the row opens its panel: a convenience for the pointer, as the
                  // button is the control. A click on a control in a cell is that control's.
                  if (!expansion) return;
                  const control = (event.target as Element).closest(CONTROLS);
                  if (control && event.currentTarget.contains(control)) return;
                  expansion.onExpandedChange(row, !isExpanded);
                };

                return (
                  <Fragment key={id}>
                    <tr
                      aria-selected={selection ? isSelected : undefined}
                      className={cn(
                        ROW,
                        "not-data-selected:hover:bg-surface-hover data-activatable:cursor-pointer",
                        "data-expanded:bg-primary-pale data-selected:bg-selected",
                        // An outline, not a ring: a box-shadow does not draw on a table row.
                        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                        rowClassName?.(row),
                      )}
                      data-activatable={onRowActivate || expansion ? "" : undefined}
                      data-selected={isSelected || undefined}
                      data-expanded={isExpanded || undefined}
                      {...(onRowActivate || expansion ? { onClick: onRowClick } : {})}
                      {...(onRowActivate
                        ? {
                            tabIndex: 0,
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
                      {columns.map((column, at) => (
                        <td key={column.id} className={cn(CELL, ALIGN[column.align ?? "start"], column.cellClassName)}>
                          {expansion && at === 0 ? (
                            <button
                              type="button"
                              aria-label={expansion.toggleLabel(row)}
                              aria-expanded={isExpanded}
                              // Points at the panel only while it is there.
                              {...(isExpanded ? { "aria-controls": panelId } : {})}
                              className={DISCLOSURE}
                              onClick={(event) => {
                                // The row's own click would toggle it back.
                                event.stopPropagation();
                                expansion.onExpandedChange(row, !isExpanded);
                              }}
                            >
                              <ChevronRight
                                aria-hidden="true"
                                className={cn(
                                  "size-4 transition-transform duration-150 motion-reduce:transition-none rtl:rotate-180",
                                  isExpanded && "rotate-90 rtl:rotate-90",
                                )}
                              />
                            </button>
                          ) : null}
                          {column.cell(row)}
                        </td>
                      ))}
                    </tr>
                    {isExpanded ? (
                      <tr className={cn(ROW, "bg-primary-pale")}>
                        <td id={panelId} colSpan={columns.length + (selection ? 1 : 0)} className="px-4.5 pb-4">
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
