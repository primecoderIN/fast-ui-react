"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { ChevronRight } from "lucide-react";
import { cn } from "../../utils/cn";

export interface TreeViewItem {
  /** Identifies the item in `selected` and `expanded`. Unique in the whole tree. */
  id: string;
  label: string;
  /** A glyph before the label. */
  icon?: ReactNode;
  /** Makes the item a branch that opens to show these. */
  children?: readonly TreeViewItem[] | undefined;
  disabled?: boolean | undefined;
}

export interface TreeViewProps {
  items: readonly TreeViewItem[];
  /** The `id` of the chosen item, or null for none. */
  selected?: string | null | undefined;
  /** Called with the `id` of the item the person chooses. */
  onSelectedChange?: ((id: string) => void) | undefined;
  /** The `id`s of the open branches. Leave it out to let the tree keep its own. */
  expanded?: readonly string[] | undefined;
  /** The `id`s of the branches that start open, when the tree keeps its own. */
  defaultExpanded?: readonly string[] | undefined;
  /** Called with the `id`s of the open branches. */
  onExpandedChange?: ((expanded: string[]) => void) | undefined;
  /** Accessible name of the tree, e.g. "Files". */
  "aria-label": string;
  className?: string | undefined;
}

/** An item as laid out for the keyboard: what is on show, in order, with where it sits. */
interface Row {
  item: TreeViewItem;
  level: number;
  position: number;
  size: number;
  parent: string | null;
}

const ROW_CLASS = cn(
  "flex min-h-8 cursor-pointer items-center gap-1.5 rounded-sm pe-2 text-body-sm text-fg-body outline-none",
  "hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset",
  "data-selected:bg-primary-light data-selected:text-primary-text aria-disabled:cursor-not-allowed aria-disabled:opacity-48",
);

/**
 * A tree of items that open and close: folders and files, a hierarchy of categories. A tree is one stop in the Tab
 * order; the arrow keys do the rest: Up and Down move through what is showing, the key toward the end edge opens a
 * branch (and, on an open one, goes to its first child), the key toward the start edge closes it (and, on a
 * closed one, goes to its parent), Home and End go to the first and last, Enter or Space chooses. A click chooses
 * an item and opens or closes a branch. For picking one value from a list, see TreeSelect.
 */
export const TreeView = ({
  items,
  selected = null,
  onSelectedChange,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  "aria-label": ariaLabel,
  className,
}: TreeViewProps) => {
  const direction = useDirection();
  const [ownExpanded, setOwnExpanded] = useState<readonly string[]>(defaultExpanded);
  const open = expanded ?? ownExpanded;
  const [focusId, setFocusId] = useState<string | null>(null);
  const root = useRef<HTMLUListElement>(null);
  const shouldFocus = useRef(false);

  const setOpen = (next: string[]) => {
    if (expanded === undefined) setOwnExpanded(next);
    onExpandedChange?.(next);
  };
  const toggle = (id: string, to: boolean) => {
    setOpen(to ? [...open.filter((other) => other !== id), id] : open.filter((other) => other !== id));
  };

  // What is on show, in order, for the arrow keys.
  const rows: Row[] = [];
  const collect = (list: readonly TreeViewItem[], level: number, parent: string | null) => {
    list.forEach((item, at) => {
      rows.push({ item, level, position: at + 1, size: list.length, parent });
      if (item.children && open.includes(item.id)) collect(item.children, level + 1, item.id);
    });
  };
  collect(items, 1, null);

  // The item in the tab order: the one the keys last reached, else the chosen one, else the first.
  const tabId = rows.find((row) => row.item.id === focusId)?.item.id ?? rows.find((row) => row.item.id === selected)?.item.id ?? rows[0]?.item.id;

  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    root.current?.querySelector<HTMLElement>("[data-tab-stop]")?.focus();
  });

  const reach = (id: string) => {
    shouldFocus.current = true;
    setFocusId(id);
  };

  const choose = (row: Row) => {
    if (row.item.disabled) return;
    setFocusId(row.item.id);
    onSelectedChange?.(row.item.id);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-tree-id]");
    const id = target?.dataset["treeId"];
    const at = rows.findIndex((row) => row.item.id === id);
    const row = rows[at];
    if (!row) return;
    const end = direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    const start = direction === "rtl" ? "ArrowRight" : "ArrowLeft";
    const isBranch = row.item.children !== undefined;
    const isOpen = open.includes(row.item.id);
    let next: string | undefined;

    if (event.key === "ArrowDown") next = rows[at + 1]?.item.id;
    else if (event.key === "ArrowUp") next = rows[at - 1]?.item.id;
    else if (event.key === "Home") next = rows[0]?.item.id;
    else if (event.key === "End") next = rows[rows.length - 1]?.item.id;
    else if (event.key === end) {
      if (!isBranch) return;
      if (!isOpen) {
        event.preventDefault();
        toggle(row.item.id, true);
        return;
      }
      next = rows[at + 1]?.item.id;
    } else if (event.key === start) {
      if (isBranch && isOpen) {
        event.preventDefault();
        toggle(row.item.id, false);
        return;
      }
      next = row.parent ?? undefined;
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(row);
      if (isBranch) toggle(row.item.id, !isOpen);
      return;
    } else return;

    event.preventDefault();
    if (next !== undefined) reach(next);
  };

  const branch = (list: readonly TreeViewItem[], level: number): ReactNode =>
    list.map((item, at) => {
      const isBranch = item.children !== undefined;
      const isOpen = isBranch && open.includes(item.id);
      const row: Row = { item, level, position: at + 1, size: list.length, parent: null };
      return (
        <li key={item.id} role="none">
          <div
            role="treeitem"
            data-tree-id={item.id}
            aria-level={level}
            aria-posinset={at + 1}
            aria-setsize={list.length}
            aria-selected={selected === item.id}
            aria-disabled={item.disabled || undefined}
            {...(isBranch ? { "aria-expanded": isOpen } : {})}
            tabIndex={item.id === tabId ? 0 : -1}
            {...(item.id === tabId ? { "data-tab-stop": "" } : {})}
            {...(selected === item.id ? { "data-selected": "" } : {})}
            className={ROW_CLASS}
            // Each level indents by one step of the tree.
            style={{ paddingInlineStart: `${String(level * 12 - 4)}px` }}
            onClick={() => {
              choose(row);
              if (isBranch && !item.disabled) toggle(item.id, !isOpen);
            }}
          >
            <span className="inline-flex size-4 shrink-0 items-center justify-center text-fg-secondary">
              {isBranch ? (
                <ChevronRight aria-hidden="true" className={cn("size-3.5 transition-transform duration-150 motion-reduce:transition-none rtl:rotate-180", isOpen && "rotate-90 rtl:rotate-90")} />
              ) : null}
            </span>
            {item.icon ? <span className="inline-flex shrink-0 [&_svg]:size-4">{item.icon}</span> : null}
            <span className="min-w-0 truncate">{item.label}</span>
          </div>
          {isBranch && isOpen ? (
            <ul role="group" className="m-0 list-none p-0">
              {branch(item.children ?? [], level + 1)}
            </ul>
          ) : null}
        </li>
      );
    });

  return (
    <ul
      ref={root}
      role="tree"
      aria-label={ariaLabel}
      className={cn("m-0 list-none p-0", className)}
      onKeyDown={onKeyDown}
    >
      {branch(items, 1)}
    </ul>
  );
};
