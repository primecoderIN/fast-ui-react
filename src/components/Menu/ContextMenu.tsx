"use client";

import type { ReactNode } from "react";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import { MENU_POPUP } from "./Menu";

export interface ContextMenuProps {
  /** The menu's items: MenuItem, MenuSeparator, MenuSubmenu and the rest of Menu's parts. */
  menu: ReactNode;
  /** The area that opens the menu when it is right-clicked or long-pressed. */
  children: ReactNode;
  /** Names the area, for a screen reader to say what has a menu. */
  "aria-label"?: string | undefined;
  className?: string | undefined;
}

/**
 * A menu that opens where the pointer is, from a right click or a long press on its area, or from the keyboard's
 * Menu key or Shift and F10 while the area has the focus. Its items are the same as Menu's. A context menu is a
 * shortcut, never the only way: whatever it does must be reachable another way too.
 */
export const ContextMenu = ({ menu, children, "aria-label": ariaLabel, className }: ContextMenuProps) => (
  <BaseContextMenu.Root>
    <BaseContextMenu.Trigger
      {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
      className={cn("outline-none focus-visible:ring-2 focus-visible:ring-focus", className)}
    >
      {children}
    </BaseContextMenu.Trigger>
    <BaseContextMenu.Portal>
      <BaseContextMenu.Positioner className={popup.positioner}>
        <BaseContextMenu.Popup className={MENU_POPUP}>{menu}</BaseContextMenu.Popup>
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  </BaseContextMenu.Root>
);
