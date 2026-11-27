"use client";

import type { ReactNode } from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import { MENU_POPUP } from "../../components/Menu/Menu";

export interface MenubarProps {
  /** The menus: one MenubarMenu each. */
  children: ReactNode;
  /** Accessible name of the bar, e.g. "Application". */
  "aria-label": string;
  className?: string | undefined;
}

/**
 * An application's menu bar (File, Edit, View): a row of menus that is one stop in the Tab order. The left and
 * right arrow keys move between the menus (the other way in right to left), and while one is open, moving to
 * another opens it at once. Each menu's items are Menu's.
 */
export const Menubar = ({ children, "aria-label": ariaLabel, className }: MenubarProps) => (
  <BaseMenubar
    aria-label={ariaLabel}
    className={cn("inline-flex items-center gap-0.5 rounded-md border border-line bg-surface p-0.75", className)}
  >
    {children}
  </BaseMenubar>
);

export interface MenubarMenuProps {
  /** The button on the bar that opens the menu. */
  label: string;
  /** The menu's items: MenuItem, MenuSeparator, MenuSubmenu and the rest of Menu's parts. */
  children: ReactNode;
}

/** One menu of a Menubar. */
export const MenubarMenu = ({ label, children }: MenubarMenuProps) => (
  <BaseMenu.Root>
    <BaseMenu.Trigger
      className={cn(
        "inline-flex h-8 cursor-pointer items-center rounded-sm border-0 bg-transparent px-3 text-caption font-medium text-fg-body outline-none",
        "transition-colors duration-150 ease-standard hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus",
        "data-popup-open:bg-primary-light data-popup-open:text-primary-text",
      )}
    >
      {label}
    </BaseMenu.Trigger>
    <BaseMenu.Portal>
      <BaseMenu.Positioner className={popup.positioner} sideOffset={6} align="start">
        <BaseMenu.Popup className={MENU_POPUP}>{children}</BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  </BaseMenu.Root>
);
