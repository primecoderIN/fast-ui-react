/*
 * The surface shared by every floating panel built on Base UI's Positioner and
 * Popup parts: select, combobox, menu, popover and (for the positioner) tooltip.
 * Components import this as a namespace and join their own classes with `cn`:
 *
 *   import * as popup from "../../utils/popup";
 *   <Menu.Popup className={cn(popup.popup, "min-w-43.5")} />
 */

/** The positioning layer. Popups, menus and tooltips share one z-index above dialogs. */
export const positioner = "z-1200 outline-none";

/** The panel: Figma's context menu (10px radius, 6px padding, a deep soft shadow), fading in. */
export const popup = [
  "box-border max-h-(--available-height) overflow-y-auto rounded-tile border border-line bg-surface p-1.5 text-fg-body shadow-md outline-none",
  "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-standard",
  "data-starting-style:scale-98 data-starting-style:opacity-0",
  "data-ending-style:scale-98 data-ending-style:opacity-0",
].join(" ");

/**
 * A row in a list of choices: select option, menu item, combobox option. Teal while highlighted. Figma draws a 7px
 * corner; the theme's small radius stands in for it, so a theme's radii reach the rows.
 */
export const item = [
  "box-border flex min-h-9.5 cursor-default select-none items-center gap-2.25 rounded-sm px-2.5 py-1.5 text-body-sm text-fg-body outline-none",
  "data-highlighted:bg-primary-light data-highlighted:text-primary-text data-disabled:text-fg-disabled",
].join(" ");

/** The slot that holds a check mark: empty and fixed-width when the item is not selected. */
export const indicator =
  "inline-flex w-4 shrink-0 items-center justify-center text-primary-text [&_svg]:size-4";

export const separator = "my-1 h-px bg-line";
