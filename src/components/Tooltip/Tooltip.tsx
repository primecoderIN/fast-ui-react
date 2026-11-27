"use client";

import type { ReactElement, ReactNode } from "react";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import * as popup from "../../utils/popup";

/** Inverted: dark on a light page, light on a dark one. */
export const TOOLTIP = [
  "box-border max-w-70 rounded-sm bg-fg px-2 py-1.5 text-caption text-surface",
  "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-standard",
  "data-starting-style:scale-96 data-starting-style:opacity-0",
  "data-ending-style:scale-96 data-ending-style:opacity-0",
].join(" ");

interface TooltipProps {
  content: ReactNode;
  /** The element the tooltip describes. It is the trigger itself, so it keeps its own props. */
  children: ReactElement;
  /** `inline-start` and `inline-end` follow the text direction. */
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end" | undefined;
}

/**
 * A short label shown on hover and keyboard focus. Supplementary only: it never
 * appears on touch, so the trigger must have its own accessible name.
 */
export const Tooltip = ({ content, children, side = "top" }: TooltipProps) => (
  <BaseTooltip.Root>
    <BaseTooltip.Trigger render={children} />
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner className={popup.positioner} side={side} sideOffset={8}>
        <BaseTooltip.Popup className={TOOLTIP}>{content}</BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  </BaseTooltip.Root>
);
