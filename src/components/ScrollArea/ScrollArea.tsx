"use client";

import type { CSSProperties, ReactNode } from "react";
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { cn } from "../../utils/cn";

export interface ScrollAreaProps {
  children: ReactNode;
  /**
   * Accessible name of the scrolling region, e.g. "Activity log". The region takes the keyboard focus, so the
   * arrow keys, Page Up and Page Down scroll it for a person who cannot use a pointer.
   */
  "aria-label": string;
  /** Which way it scrolls: up and down (default), sideways, or both. */
  orientation?: "vertical" | "horizontal" | "both" | undefined;
  /**
   * The size that makes it scroll: `{ maxHeight: 320 }`. Without one the area is as tall as its content and has
   * nothing to scroll. A number is pixels.
   */
  style?: CSSProperties | undefined;
  className?: string | undefined;
}

const THUMB = "rounded-pill bg-line-strong";

/**
 * A region that scrolls with the design system's own slim scrollbars, which show while the pointer is over it or
 * it scrolls. The browser's scrolling still does the work (wheel, touch, keys), so it feels native. Give it a
 * height or width through `style`.
 */
export const ScrollArea = ({
  children,
  "aria-label": ariaLabel,
  orientation = "vertical",
  style,
  className,
}: ScrollAreaProps) => (
  <BaseScrollArea.Root style={style} className={cn("relative min-w-0 overflow-hidden", className)}>
    <BaseScrollArea.Viewport
      role="region"
      aria-label={ariaLabel}
      tabIndex={0}
      className="size-full max-h-[inherit] max-w-[inherit] rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset"
    >
      <BaseScrollArea.Content>{children}</BaseScrollArea.Content>
    </BaseScrollArea.Viewport>
    {orientation === "horizontal" ? null : (
      <BaseScrollArea.Scrollbar
        orientation="vertical"
        className="flex w-2 touch-none p-0.5 opacity-0 transition-opacity duration-150 select-none data-hovering:opacity-100 data-scrolling:opacity-100 motion-reduce:transition-none"
      >
        <BaseScrollArea.Thumb className={cn(THUMB, "w-full")} />
      </BaseScrollArea.Scrollbar>
    )}
    {orientation === "vertical" ? null : (
      <BaseScrollArea.Scrollbar
        orientation="horizontal"
        className="flex h-2 touch-none flex-col p-0.5 opacity-0 transition-opacity duration-150 select-none data-hovering:opacity-100 data-scrolling:opacity-100 motion-reduce:transition-none"
      >
        <BaseScrollArea.Thumb className={cn(THUMB, "h-full")} />
      </BaseScrollArea.Scrollbar>
    )}
    {orientation === "both" ? <BaseScrollArea.Corner /> : null}
  </BaseScrollArea.Root>
);
