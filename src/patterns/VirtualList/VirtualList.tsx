"use client";

import { useImperativeHandle, useRef, useState, type ReactNode, type Ref, type UIEvent } from "react";
import { cn } from "../../utils/cn";

/** Imperative handle exposed via `VirtualList`'s `listRef` prop. */
export interface VirtualListHandle {
  /** Scrolls the viewport so the item at `index` aligns with the top edge. */
  scrollToIndex: (index: number) => void;
}

export interface VirtualListProps<TItem> {
  /** Full array of items to virtualize. Only visible rows plus `overscan` are mounted in the DOM. */
  items: readonly TItem[];
  /** Renders the content inside each fixed-height row. */
  renderItem: (item: TItem, index: number) => ReactNode;
  /** Fixed row height in pixels used to compute the visible slice. Default `44`. */
  itemHeight?: number | undefined;
  /** Scroll viewport height in pixels. Default `360`. */
  height?: number | undefined;
  /** Extra rows rendered above and below the viewport to prevent blank flashes while scrolling. Default `5`. */
  overscan?: number | undefined;
  /** Returns a stable React key for each item (defaults to its array index). */
  getItemKey?: ((item: TItem, index: number) => string | number) | undefined;
  /** Content shown centered in the viewport when `items` is empty. */
  emptyText?: ReactNode | undefined;
  /** Called when a row is clicked. */
  onItemClick?: ((item: TItem, index: number) => void) | undefined;
  /** Imperative handle exposing `scrollToIndex(index)`. */
  listRef?: Ref<VirtualListHandle> | undefined;
  /** Accessible name of the virtualized list. */
  "aria-label"?: string | undefined;
  /** Extra classes on the scrollable container, merged last. */
  className?: string | undefined;
}

/**
 * High-performance, SSR-safe windowed virtual list rendering only visible items plus an overscan buffer for
 * smooth scrolling over large datasets with zero external dependencies.
 */
export const VirtualList = <TItem,>({
  items,
  renderItem,
  itemHeight = 44,
  height = 360,
  overscan = 5,
  getItemKey,
  emptyText,
  onItemClick,
  listRef,
  "aria-label": ariaLabel,
  className,
}: VirtualListProps<TItem>) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);

  const rowH = Math.max(16, itemHeight);
  const viewH = Math.max(rowH, height);
  const buffer = Math.max(0, overscan);
  const totalHeight = items.length * rowH;
  const maxScrollTop = Math.max(0, totalHeight - viewH);
  const effectiveScrollTop = Math.min(scrollTop, maxScrollTop);

  const count = Math.ceil(viewH / rowH) + buffer * 2;
  const maxStart = Math.max(0, items.length - count);
  const start = Math.max(0, Math.min(maxStart, Math.floor(effectiveScrollTop / rowH) - buffer));
  const end = Math.min(items.length, start + count);
  const offsetTop = start * rowH;

  useImperativeHandle(
    listRef,
    () => ({
      scrollToIndex(index: number) {
        if (items.length === 0) return;
        const clamped = Math.max(0, Math.min(items.length - 1, Math.trunc(index)));
        const target = clamped * rowH;
        setScrollTop(target);
        if (viewportRef.current) viewportRef.current.scrollTop = target;
      },
    }),
    [items.length, rowH],
  );

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    setScrollTop(event.currentTarget.scrollTop);
  };

  const visible: { item: TItem; index: number }[] = [];
  for (let index = start; index < end; index += 1) {
    const item = items[index];
    if (item !== undefined) visible.push({ item, index });
  }

  return (
    <div
      ref={viewportRef}
      role={items.length > 0 ? "list" : "region"}
      tabIndex={0}
      aria-label={ariaLabel}
      style={{ height }}
      onScroll={handleScroll}
      className={cn(
        "w-full overflow-y-auto rounded-md border border-line bg-surface focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none",
        className,
      )}
    >
      {items.length === 0 ? (
        <div className="flex h-full items-center justify-center px-4 text-body-sm text-fg-tertiary">{emptyText}</div>
      ) : (
        <div className="relative w-full" style={{ height: totalHeight }}>
          <div className="absolute inset-x-0 top-0" style={{ transform: `translateY(${String(offsetTop)}px)` }}>
            {visible.map(({ item, index }) => {
              const key = getItemKey ? getItemKey(item, index) : index;
              return onItemClick ? (
                <div
                  key={key}
                  role="listitem"
                  style={{ height: rowH }}
                  className="border-b border-line-subtle last:border-0"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onItemClick(item, index);
                    }}
                    className="box-border flex size-full cursor-pointer items-center border-0 bg-transparent px-4 text-start text-body-sm text-fg-body transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none focus-visible:ring-inset"
                  >
                    {renderItem(item, index)}
                  </button>
                </div>
              ) : (
                <div
                  key={key}
                  role="listitem"
                  style={{ height: rowH }}
                  className="box-border flex items-center border-b border-line-subtle px-4 text-body-sm text-fg-body last:border-0 hover:bg-surface-hover"
                >
                  {renderItem(item, index)}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
