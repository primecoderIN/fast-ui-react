"use client";

import type { ReactElement, ReactNode } from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Check, ChevronRight } from "lucide-react";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";

/** A menu row; the roomier "large" menu of the app bar raises the row to 40px and the text to 16px. */
const MENU_ITEM = cn(
  popup.item,
  "cursor-pointer justify-start data-disabled:cursor-not-allowed [&_svg]:size-3.75",
  "group-data-[size=large]/menu:min-h-10 group-data-[size=large]/menu:text-body-lg",
);

/**
 * Deleting, removing: red at rest and on a red wash while highlighted. In the dark theme the text takes the
 * lighter red made for text, as the button red is under 4.5:1 on the dark popup.
 */
const MENU_ITEM_DANGER = cn(
  "text-destructive data-highlighted:bg-error-wash data-highlighted:text-destructive",
  "dark:text-error-text dark:data-highlighted:text-error-text",
);

/** The choice in force: a brand tint and brand text, kept while the row is highlighted. */
const MENU_RADIO_ITEM = cn(
  MENU_ITEM,
  "data-checked:bg-primary-light data-checked:text-primary-text data-checked:data-highlighted:bg-primary-light",
);

interface MenuProps {
  /** The button that opens the menu. It is the trigger itself, so it keeps its own look and props. */
  trigger: ReactElement;
  children: ReactNode;
  /** Which edge of the trigger the menu lines up with. */
  align?: "start" | "center" | "end" | undefined;
  /** "large" is the roomier menu: 40px rows and 16px text. */
  size?: "default" | "large" | undefined;
}

/** A menu that opens from a button: items, radio choices, separators. */
export const Menu = ({ trigger, children, align = "end", size = "default" }: MenuProps) => (
  <BaseMenu.Root>
    <BaseMenu.Trigger render={trigger} />
    <BaseMenu.Portal>
      <BaseMenu.Positioner className={popup.positioner} sideOffset={6} align={align}>
        <BaseMenu.Popup
          className={MENU_POPUP}
          data-size={size}
        >
          {children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  </BaseMenu.Root>
);

interface MenuItemProps {
  children: ReactNode;
  /** An icon sized by font-size, before the label. It takes the row's colour. */
  icon?: ReactNode | undefined;
  onClick?: (() => void) | undefined;
  disabled?: boolean | undefined;
  /** "danger" for an action that deletes or removes. */
  tone?: "default" | "danger" | undefined;
}

/** One command of a `Menu`: a label with an optional icon. `tone="danger"` marks one that deletes or removes. */
export const MenuItem = ({ children, icon, onClick, disabled, tone = "default" }: MenuItemProps) => (
  <BaseMenu.Item
    className={cn(MENU_ITEM, tone === "danger" && MENU_ITEM_DANGER)}
    {...(disabled === undefined ? {} : { disabled })}
    {...(onClick
      ? {
          onClick: () => {
            onClick();
          },
        }
      : {})}
  >
    {icon ? <span className="inline-flex shrink-0">{icon}</span> : null}
    {children}
  </BaseMenu.Item>
);

/** The popup's own look, shared with the context menu and the menu bar's menus. */
export const MENU_POPUP = cn(popup.popup, "group/menu min-w-43.5");

/** A rule between groups of items, e.g. before a destructive one. */
export const MenuSeparator = () => <BaseMenu.Separator className={popup.separator} />;

interface MenuRadioGroupProps<TValue extends string> {
  value: TValue;
  onValueChange: (value: TValue) => void;
  /** Accessible name of the group, e.g. "Language". */
  "aria-label": string;
  children: ReactNode;
}

/** A set of mutually exclusive choices; the one in force is ticked. */
export const MenuRadioGroup = <TValue extends string>({
  value,
  onValueChange,
  "aria-label": ariaLabel,
  children,
}: MenuRadioGroupProps<TValue>) => (
  <BaseMenu.RadioGroup
    value={value}
    aria-label={ariaLabel}
    onValueChange={(next) => {
      onValueChange(next as TValue);
    }}
  >
    {children}
  </BaseMenu.RadioGroup>
);

interface MenuRadioItemProps {
  value: string;
  children: ReactNode;
}

/** A radio choice: the label, with a check at the end edge when it is the one in force. */
export const MenuRadioItem = ({ value, children }: MenuRadioItemProps) => (
  <BaseMenu.RadioItem value={value} closeOnClick className={MENU_RADIO_ITEM}>
    <span className="flex-1">{children}</span>
    <BaseMenu.RadioItemIndicator className="inline-flex shrink-0 [&_svg]:size-4">
      <Check aria-hidden="true" />
    </BaseMenu.RadioItemIndicator>
  </BaseMenu.RadioItem>
);

interface MenuCheckboxItemProps {
  /** Whether the option is on. */
  checked: boolean;
  /** Called with the new state when the person chooses the item. */
  onCheckedChange: (checked: boolean) => void;
  children: ReactNode;
  disabled?: boolean | undefined;
  /** Close the menu when the item is chosen. Default false: a person often sets several options in one visit. */
  closeOnClick?: boolean | undefined;
}

/** An option that is on or off, with a check at the end edge while it is on ("Show grid", "Word wrap"). */
export const MenuCheckboxItem = ({ checked, onCheckedChange, children, disabled, closeOnClick = false }: MenuCheckboxItemProps) => (
  <BaseMenu.CheckboxItem
    checked={checked}
    onCheckedChange={(next) => {
      onCheckedChange(next);
    }}
    closeOnClick={closeOnClick}
    {...(disabled === undefined ? {} : { disabled })}
    className={MENU_RADIO_ITEM}
  >
    <span className="flex-1">{children}</span>
    <BaseMenu.CheckboxItemIndicator className="inline-flex shrink-0 [&_svg]:size-4">
      <Check aria-hidden="true" />
    </BaseMenu.CheckboxItemIndicator>
  </BaseMenu.CheckboxItem>
);

interface MenuLinkItemProps {
  href?: string | undefined;
  children: ReactNode;
  /** An icon sized by font-size, before the label. */
  icon?: ReactNode | undefined;
  /** The app's router link, `<RouterLink to="/settings" />`, to render in place of the plain `<a>`. */
  render?: ReactElement | undefined;
}

/** An item that goes to a page: a real link, so it can be opened in a new tab and a screen reader announces it as one. */
export const MenuLinkItem = ({ href, children, icon, render }: MenuLinkItemProps) => (
  <BaseMenu.LinkItem
    {...(href ? { href } : {})}
    {...(render ? { render } : {})}
    className={cn(MENU_ITEM, "no-underline")}
  >
    {icon ? <span className="inline-flex shrink-0">{icon}</span> : null}
    {children}
  </BaseMenu.LinkItem>
);

interface MenuGroupProps {
  /** The group's name: shown above its items in small type, and its accessible name. */
  label: string;
  children: ReactNode;
}

/** Items under a small heading: "Sort by", "View". */
export const MenuGroup = ({ label, children }: MenuGroupProps) => (
  <BaseMenu.Group>
    <BaseMenu.GroupLabel className="px-2.5 pt-1.5 pb-1 text-caption font-semibold text-fg-secondary">{label}</BaseMenu.GroupLabel>
    {children}
  </BaseMenu.Group>
);

interface MenuSubmenuProps {
  /** The item that opens the submenu. */
  label: string;
  /** An icon sized by font-size, before the label. */
  icon?: ReactNode | undefined;
  disabled?: boolean | undefined;
  /** The submenu's items. */
  children: ReactNode;
}

/**
 * An item that opens a menu of its own beside it, with a chevron that points the way the page reads. The arrow
 * keys open it (toward the end edge) and close it (toward the start edge).
 */
export const MenuSubmenu = ({ label, icon, disabled, children }: MenuSubmenuProps) => (
  <BaseMenu.SubmenuRoot>
    <BaseMenu.SubmenuTrigger
      {...(disabled === undefined ? {} : { disabled })}
      className={cn(MENU_ITEM, "data-popup-open:bg-primary-light data-popup-open:text-primary-text")}
    >
      {icon ? <span className="inline-flex shrink-0">{icon}</span> : null}
      <span className="flex-1 text-start">{label}</span>
      <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-fg-secondary rtl:rotate-180" />
    </BaseMenu.SubmenuTrigger>
    <BaseMenu.Portal>
      <BaseMenu.Positioner className={popup.positioner} sideOffset={4} alignOffset={-7}>
        <BaseMenu.Popup className={MENU_POPUP}>{children}</BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  </BaseMenu.SubmenuRoot>
);
