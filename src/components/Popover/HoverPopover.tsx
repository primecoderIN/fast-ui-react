"use client";

import type { ReactElement, ReactNode } from "react";
import { Popover } from "@base-ui/react/popover";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";

interface HoverPopoverProps {
  /** The element that opens the popover. It is the trigger itself, so it keeps its own props. */
  trigger: ReactElement;
  children: ReactNode;
  /** Accessible name of the popover. */
  "aria-label": string;
  /** `inline-end` follows the text direction. */
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end" | undefined;
  align?: "start" | "center" | "end" | undefined;
  /** Set to false when the trigger is not a `<button>`, e.g. a `<span>`; Base UI then adds the button role itself. */
  nativeButton?: boolean | undefined;
}

/**
 * A panel that opens while the pointer is over its trigger, and stays open while
 * it is over the panel. The trigger is a button, so Enter or Space opens it from
 * the keyboard and Escape closes it. Focus is not moved into it, so a keyboard
 * user stays on the trigger; for a panel that should take focus, use a menu or
 * dialog instead.
 */
export const HoverPopover = ({
  trigger,
  children,
  "aria-label": ariaLabel,
  side = "bottom",
  align = "center",
  nativeButton = true,
}: HoverPopoverProps) => (
  <Popover.Root>
    <Popover.Trigger render={trigger} nativeButton={nativeButton} openOnHover delay={100} closeDelay={150} />
    <Popover.Portal>
      <Popover.Positioner className={popup.positioner} side={side} align={align} sideOffset={4}>
        <Popover.Popup
          aria-label={ariaLabel}
          initialFocus={false}
          className={cn(popup.popup, "rounded-lg p-1.5")}
        >
          {children}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
);
