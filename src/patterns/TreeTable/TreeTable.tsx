"use client";

import type { KeyboardEvent, MouseEvent } from "react";
import { ChevronRight } from "lucide-react";
import { CheckboxBox } from "../../components/Checkbox/CheckboxBox";
import { SkeletonItem } from "../../components/Skeleton/Skeleton";
import { useControllableState } from "../../hooks/useControllableState";
import { useTheme } from "../../hooks/useTheme";
import { cn } from "../../utils/cn";
import type { DataTableColumn } from "../DataTable/DataTable";

/** A single hierarchical node inside `TreeTable`. */
export interface TreeTableNode<TRow = Record<string, unknown>> {
  /** Stable unique identifier for the row node. */
  id: string;
  /** Row data rendered by each column's `cell` callback. */
  data: TRow;
  /** Nested child nodes rendered beneath this node when its `id` is expanded. */
  children?: readonly TreeTableNode<TRow>[] | undefined;
  /** Disables row selection for this node when `true`. */
  disabled?: boolean | undefined;
}

/** Accessible texts for `TreeTable` disclosure buttons and selection checkboxes. */
export interface TreeTableLabels {
  /** Accessible name of an expand button, e.g. `"Expand row"`. */
  expand: string;
  /** Accessible name of a collapse button, e.g. `"Collapse row"`. */
  collapse: string;
  /** Accessible name of the header select-all checkbox, e.g. `"Select all rows"`. */
  selectAll: string;
  /** Accessible prefix of each row selection checkbox, e.g. `"Select row"`. */
  selectRow: string;
}

/** Ready-made English labels for `TreeTable`. Pass a translated `labels` object for other languages. */
export const ENGLISH_TREE_TABLE_LABELS: TreeTableLabels = {
  expand: "Expand row",
  collapse: "Collapse row",
  selectAll: "Select all rows",
  selectRow: "Select row",
};

interface FlattenedTreeRow<TRow> {
  node: TreeTableNode<TRow>;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
}

export interface TreeTableProps<TRow> {
  /** Hierarchical root nodes displayed in the tree grid. */
  nodes: readonly TreeTableNode<TRow>[];
  /** Column definitions shared with `DataTable` (`id`, `header`, `cell`, `align`, `width`, `cellClassName`). */
  columns: readonly DataTableColumn<TRow>[];
  /** Controlled list of expanded node ids. */
  expandedIds?: readonly string[] | undefined;
  /** Initial expanded node ids when uncontrolled. */
  defaultExpandedIds?: readonly string[] | undefined;
  /** Called with the updated expanded node ids when a branch expands or collapses. */
  onExpandedIdsChange?: ((ids: string[]) => void) | undefined;
  /** Enables row selection checkboxes and header select-all control. Default `false`. */
  selectable?: boolean | undefined;
  /** Controlled list of selected node ids. */
  selectedIds?: readonly string[] | undefined;
  /** Initial selected node ids when uncontrolled. */
  defaultSelectedIds?: readonly string[] | undefined;
  /** Called with the updated selected node ids when selection changes. */
  onSelectedIdsChange?: ((ids: string[]) => void) | undefined;
  /** Displays skeleton placeholder rows instead of data while loading. Default `false`. */
  loading?: boolean | undefined;
  /** Number of skeleton placeholder rows rendered while `loading` is `true`. Default `4`. */
  loadingRows?: number | undefined;
  /** Compact row height and tighter cell padding. Default `false`. */
  dense?: boolean | undefined;
  /** Alternates row background tint on odd rows. Default `false`. */
  striped?: boolean | undefined;
  /** Message shown when `nodes` is empty. */
  emptyText?: string | undefined;
  /** Accessible names for expand, collapse, and checkbox controls. Defaults to `ENGLISH_TREE_TABLE_LABELS`. */
  labels?: TreeTableLabels | undefined;
  /** Called when a row is clicked. */
  onRowClick?: ((node: TreeTableNode<TRow>) => void) | undefined;
  /** Accessible name of the tree grid. */
  "aria-label"?: string | undefined;
  /** Extra classes on the outer frame, merged last. */
  className?: string | undefined;
}

const flattenNodes = <TRow,>(
  nodes: readonly TreeTableNode<TRow>[],
  expandedSet: ReadonlySet<string>,
): FlattenedTreeRow<TRow>[] => {
  const output: FlattenedTreeRow<TRow>[] = [];
  const walk = (list: readonly TreeTableNode<TRow>[], depth: number) => {
    for (const node of list) {
      const hasChildren = Boolean(node.children && node.children.length > 0);
      const expanded = hasChildren && expandedSet.has(node.id);
      output.push({ node, depth, hasChildren, expanded });
      if (expanded && node.children) walk(node.children, depth + 1);
    }
  };
  walk(nodes, 0);
  return output;
};

const EMPTY_IDS: readonly string[] = [];

/**
 * Hierarchical expandable and selectable tree data grid (`role="treegrid"`) with logical RTL indentation,
 * RTL-aware ArrowRight/ArrowLeft expand/collapse keyboard navigation, custom cell renderers, and skeleton
 * loading.
 */
export const TreeTable = <TRow,>({
  nodes,
  columns,
  expandedIds,
  defaultExpandedIds = EMPTY_IDS,
  onExpandedIdsChange,
  selectable = false,
  selectedIds,
  defaultSelectedIds = EMPTY_IDS,
  onSelectedIdsChange,
  loading = false,
  loadingRows = 4,
  dense = false,
  striped = false,
  emptyText = "No records found",
  labels = ENGLISH_TREE_TABLE_LABELS,
  onRowClick,
  "aria-label": ariaLabel,
  className,
}: TreeTableProps<TRow>) => {
  const { direction } = useTheme();
  const [currentExpanded, setCurrentExpanded] = useControllableState<readonly string[]>({
    value: expandedIds,
    defaultValue: defaultExpandedIds,
    onValueChange: (next) => {
      onExpandedIdsChange?.([...next]);
    },
  });
  const [currentSelected, setCurrentSelected] = useControllableState<readonly string[]>({
    value: selectedIds,
    defaultValue: defaultSelectedIds,
    onValueChange: (next) => {
      onSelectedIdsChange?.([...next]);
    },
  });

  const expandedSet = new Set(currentExpanded);
  const selectedSet = new Set(currentSelected);
  const visibleRows = flattenNodes(nodes, expandedSet);
  const selectableRows = visibleRows.filter((entry) => !entry.node.disabled);
  const allSelected = selectableRows.length > 0 && selectableRows.every((entry) => selectedSet.has(entry.node.id));
  const someSelected = selectableRows.some((entry) => selectedSet.has(entry.node.id));
  const totalColSpan = columns.length + (selectable ? 1 : 0);

  const toggleExpand = (id: string) => {
    const next = expandedSet.has(id) ? currentExpanded.filter((item) => item !== id) : [...currentExpanded, id];
    setCurrentExpanded(next);
  };

  const toggleRow = (id: string) => {
    const next = selectedSet.has(id) ? currentSelected.filter((item) => item !== id) : [...currentSelected, id];
    setCurrentSelected(next);
  };

  const toggleAll = () => {
    const next = new Set(currentSelected);
    if (allSelected) {
      for (const entry of selectableRows) next.delete(entry.node.id);
    } else {
      for (const entry of selectableRows) next.add(entry.node.id);
    }
    setCurrentSelected([...next]);
  };

  const handleRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, entry: FlattenedTreeRow<TRow>) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
    const expandKey = direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    const collapseKey = direction === "rtl" ? "ArrowRight" : "ArrowLeft";
    if (event.key === expandKey && entry.hasChildren && !entry.expanded) {
      event.preventDefault();
      toggleExpand(entry.node.id);
    } else if (event.key === collapseKey && entry.hasChildren && entry.expanded) {
      event.preventDefault();
      toggleExpand(entry.node.id);
    } else if (event.key === "ArrowDown") {
      const nextRow = event.currentTarget.nextElementSibling as HTMLElement | null;
      if (nextRow) {
        event.preventDefault();
        nextRow.focus();
      }
    } else if (event.key === "ArrowUp") {
      const prevRow = event.currentTarget.previousElementSibling as HTMLElement | null;
      if (prevRow) {
        event.preventDefault();
        prevRow.focus();
      }
    }
  };

  const handleRowClick = (event: MouseEvent<HTMLTableRowElement>, node: TreeTableNode<TRow>) => {
    if (!onRowClick) return;
    const target = event.target as Element;
    if (target.closest("button, a, input, [role=checkbox]")) return;
    onRowClick(node);
  };

  return (
    <div className={cn("w-full overflow-x-auto rounded-md border border-line bg-surface", className)}>
      <table
        role="treegrid"
        aria-label={ariaLabel}
        aria-busy={loading || undefined}
        className="w-full border-collapse text-start text-body-sm text-fg-body"
      >
        <thead>
          <tr>
            {selectable ? (
              <th
                scope="col"
                className="h-11.5 w-14.25 bg-muted px-3 text-center shadow-[inset_0_1px_0_var(--fast-line),inset_0_-1px_0_var(--fast-line)]"
              >
                <CheckboxBox
                  checked={allSelected}
                  indeterminate={someSelected && !allSelected}
                  aria-label={labels.selectAll}
                  onCheckedChange={toggleAll}
                />
              </th>
            ) : null}
            {columns.map((column) => (
              <th
                key={column.id}
                scope="col"
                style={column.width ? { width: column.width } : undefined}
                className={cn(
                  "h-11.5 bg-muted px-5 text-body-sm font-semibold tracking-[0.02em] whitespace-nowrap text-fg-body shadow-[inset_0_1px_0_var(--fast-line),inset_0_-1px_0_var(--fast-line)]",
                  column.align === "end" ? "text-end" : column.align === "center" ? "text-center" : "text-start",
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: Math.max(1, loadingRows) }, (_, index) => (
              <tr key={index} className="border-b border-line-subtle last:border-0">
                {selectable ? <td className="h-14 w-14.25 px-3" /> : null}
                {columns.map((column) => (
                  <td key={column.id} className={dense ? "h-11 px-4 py-2" : "h-14 px-5 py-2.5"}>
                    <SkeletonItem />
                  </td>
                ))}
              </tr>
            ))
          ) : visibleRows.length === 0 ? (
            <tr>
              <td colSpan={totalColSpan} className="px-5 py-8 text-center text-body-sm text-fg-tertiary">
                {emptyText}
              </td>
            </tr>
          ) : (
            visibleRows.map((entry, rowIndex) => {
              const isSelected = selectedSet.has(entry.node.id);
              return (
                <tr
                  key={entry.node.id}
                  aria-level={entry.depth + 1}
                  aria-expanded={entry.hasChildren ? entry.expanded : undefined}
                  aria-selected={selectable ? isSelected : undefined}
                  data-selected={isSelected ? "" : undefined}
                  tabIndex={0}
                  onKeyDown={(event) => {
                    handleRowKeyDown(event, entry);
                  }}
                  onClick={(event) => {
                    handleRowClick(event, entry.node);
                  }}
                  className={cn(
                    "border-b border-line-subtle transition-colors duration-150 last:border-0 not-data-selected:hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus data-selected:bg-selected",
                    striped && rowIndex % 2 === 1 && "bg-faint",
                    onRowClick && "cursor-pointer",
                  )}
                >
                  {selectable ? (
                    <td className="w-14.25 px-3 text-center">
                      <CheckboxBox
                        checked={isSelected}
                        disabled={entry.node.disabled ?? false}
                        aria-label={`${labels.selectRow} ${entry.node.id}`}
                        stopClickPropagation
                        onCheckedChange={() => {
                          toggleRow(entry.node.id);
                        }}
                      />
                    </td>
                  ) : null}
                  {columns.map((column, columnIndex) => (
                    <td
                      key={column.id}
                      style={columnIndex === 0 ? { paddingInlineStart: 20 + entry.depth * 20 } : undefined}
                      className={cn(
                        dense ? "h-11 px-4 py-2" : "h-14 px-5 py-2.5",
                        "align-middle text-body-sm font-normal text-fg-body",
                        column.align === "end"
                          ? "text-end tabular-nums"
                          : column.align === "center"
                            ? "text-center"
                            : "text-start",
                        column.cellClassName,
                      )}
                    >
                      {columnIndex === 0 ? (
                        <span className="inline-flex items-center gap-1.5">
                          {entry.hasChildren ? (
                            <button
                              type="button"
                              aria-expanded={entry.expanded}
                              aria-label={entry.expanded ? labels.collapse : labels.expand}
                              onClick={() => {
                                toggleExpand(entry.node.id);
                              }}
                              className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-fg-secondary transition-colors hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                            >
                              <ChevronRight
                                aria-hidden="true"
                                className={cn(
                                  "size-4 transition-transform duration-150 motion-reduce:transition-none rtl:rotate-180",
                                  entry.expanded && "rotate-90 rtl:rotate-90",
                                )}
                              />
                            </button>
                          ) : (
                            <span aria-hidden="true" className="inline-block size-6 shrink-0" />
                          )}
                          <span>{column.cell(entry.node.data)}</span>
                        </span>
                      ) : (
                        column.cell(entry.node.data)
                      )}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
