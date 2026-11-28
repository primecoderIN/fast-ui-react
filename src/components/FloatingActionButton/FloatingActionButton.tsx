"use client";

import type { ReactNode } from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import { MENU_POPUP } from "../Menu/Menu";

export interface FloatingActionButtonProps {
  /** The button's glyph, e.g. a plus. */
  icon: ReactNode;
  /** The accessible name, e.g. "New order". An extended button (with `children`) is named by its text instead. */
  "aria-label"?: string | undefined;
  /** A label beside the glyph, making an extended button. */
  children?: ReactNode | undefined;
  /** What the button does. Leave it out when `actions` is given: the button then opens a menu. */
  onClick?: (() => void) | undefined;
  /** Menu items (MenuItem and the rest of Menu's parts) the button opens above it, for several actions. */
  actions?: ReactNode | undefined;
  /** The corner: the end edge (default; the right, in left to right) or the start edge. */
  position?: "bottom-end" | "bottom-start" | undefined;
  className?: string | undefined;
}

const BUTTON = cn(
  "inline-flex h-14 min-w-14 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-primary px-4 text-body font-semibold text-on-primary shadow-lg outline-none",
  "transition-[background-color,box-shadow,translate] duration-200 ease-standard hover:bg-primary-hover active:bg-primary-active",
  "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page [&_svg]:size-6",
);

/**
 * The page's main action as a round button fixed to a corner: "New order", "Compose". With `actions` it opens a
 * menu of several above it. It sits on the sticky layer (`--fast-z-sticky`), below popups and dialogs. Use one per
 * screen, for the action people come to the screen for.
 */
export const FloatingActionButton = ({
  icon,
  "aria-label": ariaLabel,
  children,
  onClick,
  actions,
  position = "bottom-end",
  className,
}: FloatingActionButtonProps) => {
  const place = cn("fixed bottom-6 z-(--fast-z-sticky)", position === "bottom-end" ? "end-6" : "start-6", className);
  const content = (
    <>
      {icon}
      {children}
    </>
  );
  const named = children === undefined && ariaLabel ? { "aria-label": ariaLabel } : {};

  if (actions) {
    return (
      <div className={place}>
        <BaseMenu.Root>
          <BaseMenu.Trigger {...named} className={BUTTON}>
            {content}
          </BaseMenu.Trigger>
          <BaseMenu.Portal>
            <BaseMenu.Positioner
              className={popup.positioner}
              side="top"
              align={position === "bottom-end" ? "end" : "start"}
              sideOffset={10}
            >
              <BaseMenu.Popup className={MENU_POPUP}>{actions}</BaseMenu.Popup>
            </BaseMenu.Positioner>
          </BaseMenu.Portal>
        </BaseMenu.Root>
      </div>
    );
  }

  return (
    <button
      type="button"
      {...named}
      className={cn(BUTTON, place)}
      onClick={() => {
        onClick?.();
      }}
    >
      {content}
    </button>
  );
};
