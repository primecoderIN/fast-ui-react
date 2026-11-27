"use client";

import type { ReactElement, ReactNode } from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";

interface PopoverProps {
  /** The button that opens the panel. It is the trigger itself, so it keeps its own look and props. */
  trigger: ReactElement;
  children: ReactNode;
  /** Accessible name of the panel. */
  "aria-label": string;
  /** Which edge of the trigger the panel lines up with. */
  align?: "start" | "center" | "end" | undefined;
  /** Extra classes for the panel, e.g. its width. */
  className?: string | undefined;
}

/**
 * A panel that opens from a button and holds controls the person works in,
 * such as a column chooser: a heading, a few rows of checkboxes, a link.
 * Focus moves into it when it opens, Escape or a click outside closes it, and
 * focus returns to the button. For a list of actions use Menu; for a panel that
 * only explains, HoverPopover.
 */
export const Popover = ({ trigger, children, "aria-label": ariaLabel, align = "end", className }: PopoverProps) => (
  <BasePopover.Root>
    <BasePopover.Trigger render={trigger} />
    <BasePopover.Portal>
      <BasePopover.Positioner className={popup.positioner} align={align} sideOffset={6}>
        <BasePopover.Popup aria-label={ariaLabel} className={cn(popup.popup, "p-2", className)}>
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  </BasePopover.Root>
);
