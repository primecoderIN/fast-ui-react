"use client";

import { Fragment, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { cn } from "../../utils/cn";
import { dividerRange, normalizeSizes, reconcileSizes, resizeSizes, sameIds } from "./panel-sizes";

export interface ResizablePanel {
  id: string;
  content: ReactNode;
  /** The share of the container the panel starts with, in percent. Panels with none share what is left. */
  defaultSize?: number | undefined;
  /** The least the panel can be dragged to, in percent. Default 10. */
  minSize?: number | undefined;
}

/** The texts of the dividers. The design system has no i18n, so the caller supplies them. */
export interface ResizablePanelsLabels {
  /** Names the divider after panel `index` (from 0), e.g. `(i) => `Resize panels ${i + 1} and ${i + 2}``. */
  resize: (index: number) => string;
}

export interface ResizablePanelsProps {
  panels: readonly ResizablePanel[];
  labels: ResizablePanelsLabels;
  /** Side by side (default) or one above the other. */
  orientation?: "horizontal" | "vertical" | undefined;
  /** The sizes in percent, one for each panel, adding up to 100. Leave it out to let the panels keep their own. */
  sizes?: readonly number[] | undefined;
  /** Called with the sizes as a divider moves. */
  onSizesChange?: ((sizes: number[]) => void) | undefined;
  /** What the panels are, e.g. "Mail". A group's name. */
  "aria-label"?: string | undefined;
  className?: string | undefined;
}

const KEY_STEP = 1;
const KEY_STEP_LARGE = 10;

/**
 * Panels with dividers between them that the person drags to give one more room and the next less. The dividers
 * are focusable separators with a value, so the arrow keys move them too (1%, or 10% with Shift), and Home and End
 * take the panel before to its least and most. Side by side, the panels run the way the page reads. Give the
 * container a height.
 */
export const ResizablePanels = ({
  panels,
  labels,
  orientation = "horizontal",
  sizes: controlled,
  onSizesChange,
  "aria-label": ariaLabel,
  className,
}: ResizablePanelsProps) => {
  const direction = useDirection();
  const isVertical = orientation === "vertical";
  const container = useRef<HTMLDivElement>(null);
  // The sizes the panels keep themselves, with the ids they belong to: when a panel is added or removed, those that
  // stay keep their size and the sizes are scaled to add up to 100 again.
  const [own, setOwn] = useState(() => ({
    ids: panels.map((panel) => panel.id),
    sizes: normalizeSizes(
      panels.length,
      panels.map((panel) => panel.defaultSize),
    ),
  }));
  const ownSizes = sameIds(own.ids, panels) ? own.sizes : reconcileSizes(own, panels);
  const sizes = controlled ? normalizeSizes(panels.length, controlled) : ownSizes;
  const minimums = panels.map((panel) => panel.minSize ?? 10);
  /** Ends the drag in progress, if there is one: removes its listeners. */
  const endDrag = useRef<(() => void) | null>(null);

  useEffect(
    () => () => {
      endDrag.current?.();
    },
    [],
  );

  const move = (index: number, delta: number, from: readonly number[] = sizes) => {
    const next = resizeSizes(from, index, delta, minimums);
    if (!controlled) setOwn({ ids: panels.map((panel) => panel.id), sizes: next });
    onSizesChange?.(next);
  };

  const onKeyDown = (index: number, event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
    const { min, max } = dividerRange(sizes, index, minimums);
    // A divider between side-by-side panels moves with the left and right keys, which grow the panel before it in
    // the direction the page reads; between stacked panels, with up and down.
    const grow = isVertical ? "ArrowDown" : direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    const shrink = isVertical ? "ArrowUp" : direction === "rtl" ? "ArrowRight" : "ArrowLeft";
    const before = sizes[index] ?? 0;
    if (event.key === grow) move(index, step);
    else if (event.key === shrink) move(index, -step);
    else if (event.key === "Home") move(index, min - before);
    else if (event.key === "End") move(index, max - before);
    else return;
    event.preventDefault();
  };

  const onPointerDown = (index: number, event: PointerEvent<HTMLDivElement>) => {
    // Only the main button (a touch or a pen's contact is one too) drags; a right click is for a context menu.
    if (event.button !== 0) return;
    const box = container.current?.getBoundingClientRect();
    const length = box ? (isVertical ? box.height : box.width) : 0;
    if (length === 0) return;
    endDrag.current?.();
    const divider = event.currentTarget;
    const { pointerId } = event;
    try {
      divider.setPointerCapture(pointerId);
    } catch {
      // A pointer the browser does not know (a synthetic one) cannot be captured: the window's listeners still follow it.
    }
    divider.focus();
    const start = isVertical ? event.clientY : event.clientX;
    const startSizes = sizes;
    // In right to left the first panel is at the right, so moving the pointer left grows it.
    const sign = !isVertical && direction === "rtl" ? -1 : 1;
    // Another finger or pen on the page has its own pointer id: only the one that started the drag moves it.
    const onMove = (moveEvent: globalThis.PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) return;
      const at = isVertical ? moveEvent.clientY : moveEvent.clientX;
      move(index, (sign * (at - start) * 100) / length, startSizes);
    };
    // The drag ends when the pointer is lifted, when the browser cancels it (a scroll or a gesture takes over), or
    // when the divider loses the capture.
    const onEnd = (endEvent: globalThis.PointerEvent) => {
      if (endEvent.pointerId === pointerId) stop();
    };
    const stop = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
      divider.removeEventListener("lostpointercapture", onEnd);
      endDrag.current = null;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
    divider.addEventListener("lostpointercapture", onEnd);
    endDrag.current = stop;
  };

  return (
    <div
      ref={container}
      role="group"
      {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
      className={cn("flex size-full min-h-0 min-w-0", isVertical ? "flex-col" : "flex-row", className)}
    >
      {panels.map((panel, index) => {
        const { min, max } = dividerRange(sizes, index, minimums);
        return (
          <Fragment key={panel.id}>
            <div className="min-h-0 min-w-0 overflow-auto" style={{ flex: `${String(sizes[index] ?? 0)} 1 0%` }}>
              {panel.content}
            </div>
            {index < panels.length - 1 ? (
              <div
                role="separator"
                aria-orientation={isVertical ? "horizontal" : "vertical"}
                aria-label={labels.resize(index)}
                aria-valuenow={Math.round(sizes[index] ?? 0)}
                aria-valuemin={Math.round(min)}
                aria-valuemax={Math.round(max)}
                tabIndex={0}
                className={cn(
                  "relative shrink-0 touch-none bg-line transition-colors outline-none hover:bg-primary focus-visible:bg-primary",
                  isVertical ? "h-px cursor-row-resize" : "w-px cursor-col-resize",
                  // A wider strip to grab than the line that is drawn.
                  "before:absolute before:content-['']",
                  isVertical ? "before:inset-x-0 before:-inset-y-1.5" : "before:-inset-x-1.5 before:inset-y-0",
                  "focus-visible:ring-2 focus-visible:ring-focus",
                )}
                onKeyDown={(event) => {
                  onKeyDown(index, event);
                }}
                onPointerDown={(event) => {
                  onPointerDown(index, event);
                }}
              />
            ) : null}
          </Fragment>
        );
      })}
    </div>
  );
};
