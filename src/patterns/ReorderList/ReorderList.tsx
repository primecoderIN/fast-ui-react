"use client";

import { useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { cn } from "../../utils/cn";

/** An item displayed and reordered inside `ReorderList`. */
export interface ReorderItem {
  /** Stable identifier for the item. */
  id: string;
  /** Primary visible text of the item. */
  label: string;
  /** Optional secondary line rendered below `label`. */
  description?: string | undefined;
  /** Prevents dragging or moving this individual item when `true`. */
  disabled?: boolean | undefined;
}

/** Accessible texts for `ReorderList` controls and live-region move announcements. */
export interface ReorderListLabels {
  /** Accessible prefix for the move-up button, e.g. `"Move up"`. */
  moveUp: string;
  /** Accessible prefix for the move-down button, e.g. `"Move down"`. */
  moveDown: string;
  /** Builds the screen-reader announcement after an item moves (1-based `position`). */
  movedAnnouncement: (label: string, position: number, total: number) => string;
}

/** Ready-made English labels for `ReorderList`. Pass a translated `labels` object for other languages. */
export const ENGLISH_REORDER_LABELS: ReorderListLabels = {
  moveUp: "Move up",
  moveDown: "Move down",
  movedAnnouncement: (label, position, total) => `${label} moved to position ${String(position)} of ${String(total)}`,
};

export interface ReorderListProps {
  /** Ordered items to display. Controlled: update from `onItemsChange`. */
  items: readonly ReorderItem[];
  /** Called with the newly ordered array whenever an item moves via drag, keyboard, or move buttons. */
  onItemsChange: (items: ReorderItem[]) => void;
  /** Optional custom content renderer replacing the default label/description body. */
  renderItem?: ((item: ReorderItem, index: number) => ReactNode) | undefined;
  /** Disables all drag and button reordering. Default `false`. */
  disabled?: boolean | undefined;
  /** Accessible labels for the move buttons and screen-reader announcements. Defaults to `ENGLISH_REORDER_LABELS`. */
  labels?: ReorderListLabels | undefined;
  /** Accessible name of the reorderable list. */
  "aria-label"?: string | undefined;
  /** Extra classes on the outer container, merged last. */
  className?: string | undefined;
}

/**
 * Drag-and-drop and keyboard-accessible (`Alt+ArrowUp` / `Alt+ArrowDown` plus Move Up / Move Down buttons)
 * reorderable list with polite live-region announcements.
 */
export const ReorderList = ({
  items,
  onItemsChange,
  renderItem,
  disabled = false,
  labels = ENGLISH_REORDER_LABELS,
  "aria-label": ariaLabel,
  className,
}: ReorderListProps) => {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const dragFromRef = useRef<number | null>(null);

  const move = (from: number, to: number) => {
    if (disabled) return;
    if (from < 0 || from >= items.length || to < 0 || to >= items.length || from === to) return;
    const target = items[from];
    if (!target || target.disabled) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    if (!moved) return;
    next.splice(to, 0, moved);
    onItemsChange(next);
    setAnnouncement(labels.movedAnnouncement(moved.label, to + 1, next.length));
  };

  const handleDragStart = (event: DragEvent<HTMLLIElement>, item: ReorderItem, index: number) => {
    if (disabled || item.disabled) {
      event.preventDefault();
      return;
    }
    dragFromRef.current = index;
    setDraggingId(item.id);
    event.dataTransfer.setData("text/plain", item.id);
  };

  const handleDragOver = (event: DragEvent<HTMLLIElement>, index: number) => {
    if (dragFromRef.current === null) return;
    event.preventDefault();
    setOverIndex(index);
  };

  const handleDrop = (event: DragEvent<HTMLLIElement>, toIndex: number) => {
    event.preventDefault();
    if (dragFromRef.current !== null) {
      move(dragFromRef.current, toIndex);
    }
    dragFromRef.current = null;
    setDraggingId(null);
    setOverIndex(null);
  };

  const handleDragEnd = () => {
    dragFromRef.current = null;
    setDraggingId(null);
    setOverIndex(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLLIElement>, index: number) => {
    if (!event.altKey || disabled || items[index]?.disabled) return;
    if (event.key === "ArrowUp") {
      event.preventDefault();
      move(index, index - 1);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      move(index, index + 1);
    }
  };

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <ul aria-label={ariaLabel} className="m-0 flex list-none flex-col gap-1.5 p-0">
        {items.map((item, index) => {
          const itemDisabled = disabled || Boolean(item.disabled);
          const isFirst = index === 0;
          const isLast = index === items.length - 1;

          return (
            // Keyboard Alt+Arrow reordering operates on the focused listitem row.
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
            <li
              key={item.id}
              draggable={!itemDisabled}
              data-dragging={draggingId === item.id ? "" : undefined}
              data-drop-target={overIndex === index ? "" : undefined}
              // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
              onDragStart={(event) => {
                handleDragStart(event, item, index);
              }}
              onDragOver={(event) => {
                handleDragOver(event, index);
              }}
              onDrop={(event) => {
                handleDrop(event, index);
              }}
              onDragEnd={handleDragEnd}
              onKeyDown={(event) => {
                handleKeyDown(event, index);
              }}
              className={cn(
                "flex items-center justify-between gap-3 rounded-md border border-line bg-surface px-3 py-2.5 text-body-sm text-fg transition-colors outline-none focus-visible:ring-2 focus-visible:ring-focus",
                "data-dragging:opacity-50 data-drop-target:border-primary data-drop-target:bg-primary-pale",
                itemDisabled && "cursor-not-allowed border-line-subtle bg-subtle",
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <GripVertical
                  aria-hidden="true"
                  className={cn(
                    "size-4 shrink-0 text-fg-tertiary",
                    itemDisabled ? "cursor-not-allowed opacity-50" : "cursor-grab active:cursor-grabbing",
                  )}
                />
                {renderItem ? (
                  <div className="min-w-0 flex-1">{renderItem(item, index)}</div>
                ) : (
                  <div className="min-w-0">
                    <div className={cn("truncate font-medium", itemDisabled ? "text-fg-secondary" : "text-fg")}>
                      {item.label}
                    </div>
                    {item.description ? (
                      <div className="truncate text-caption text-fg-secondary">{item.description}</div>
                    ) : null}
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  disabled={itemDisabled || isFirst}
                  aria-label={`${labels.moveUp}: ${item.label}`}
                  onClick={() => {
                    move(index, index - 1);
                  }}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-sm border border-line bg-surface text-fg-secondary transition-colors not-disabled:hover:border-primary not-disabled:hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ArrowUp aria-hidden="true" className="size-3.5" />
                </button>
                <button
                  type="button"
                  disabled={itemDisabled || isLast}
                  aria-label={`${labels.moveDown}: ${item.label}`}
                  onClick={() => {
                    move(index, index + 1);
                  }}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-sm border border-line bg-surface text-fg-secondary transition-colors not-disabled:hover:border-primary not-disabled:hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ArrowDown aria-hidden="true" className="size-3.5" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </div>
  );
};
