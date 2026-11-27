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
  /** Names the area, for a screen reader to say what has a menu: with it, the area is a named group. */
  "aria-label"?: string | undefined;
  className?: string | undefined;
}

/**
 * A menu that opens where the pointer is, from a right click or a long press on its area, or from the keyboard's
 * Menu key or Shift and F10 while the area (or something in it) has the focus. The area is a tab stop for that, and
 * the browser sends those keys to it as a `contextmenu` event. Its items are the same as Menu's, and closing the
 * menu puts the focus back. A context menu is a shortcut, never the only way: whatever it does must be reachable
 * another way too.
 */
export const ContextMenu = ({ menu, children, "aria-label": ariaLabel, className }: ContextMenuProps) => (
  <BaseContextMenu.Root>
    <BaseContextMenu.Trigger
      // Focusable, so the keyboard can reach the area; a group, so the name is allowed on it.
      tabIndex={0}
      {...(ariaLabel ? { role: "group", "aria-label": ariaLabel } : {})}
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
