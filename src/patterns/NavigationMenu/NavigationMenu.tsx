"use client";

import type { ReactElement } from "react";
import { NavigationMenu as BaseNavigationMenu } from "@base-ui/react/navigation-menu";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";

export interface NavigationMenuLink {
  label: string;
  /** What the link says about where it goes, in smaller type under the label. */
  description?: string | undefined;
  href?: string | undefined;
  /** The app's router link, `<RouterLink to="/docs" />`, to render in place of the plain `<a>`. */
  render?: ReactElement | undefined;
  /** This is the page the person is on: it gets `aria-current="page"`. */
  current?: boolean | undefined;
}

export interface NavigationMenuItem extends NavigationMenuLink {
  /** Makes the item a button that opens a panel of these links. Without it the item is a link itself. */
  links?: readonly NavigationMenuLink[] | undefined;
}

export interface NavigationMenuProps {
  items: readonly NavigationMenuItem[];
  /** Accessible name of the navigation, e.g. "Main". */
  "aria-label": string;
  className?: string | undefined;
}

const TOP_LEVEL = cn(
  "inline-flex h-9 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-3 text-body-sm font-medium text-fg-body no-underline outline-none",
  "transition-colors duration-150 ease-standard hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus",
  "aria-[current=page]:text-primary-text data-popup-open:bg-primary-light data-popup-open:text-primary-text",
);

const PANEL_LINK = cn(
  "flex flex-col gap-0.5 rounded-sm px-3 py-2 text-body-sm no-underline outline-none",
  "hover:bg-primary-light focus-visible:bg-primary-light aria-[current=page]:bg-primary-light",
);

/**
 * The top navigation of a site: links, and buttons that open a panel of more links. The panels open on hover and
 * on click, and the arrow keys move between the items and into a panel; Escape closes one. For navigation down
 * the side of the page, see SideNav.
 */
export const NavigationMenu = ({ items, "aria-label": ariaLabel, className }: NavigationMenuProps) => (
  <BaseNavigationMenu.Root aria-label={ariaLabel} className={cn("min-w-0", className)}>
    <BaseNavigationMenu.List className="m-0 flex list-none items-center gap-0.5 p-0">
      {items.map((item) => (
        <BaseNavigationMenu.Item key={item.label}>
          {item.links ? (
            <>
              <BaseNavigationMenu.Trigger className={TOP_LEVEL}>
                {item.label}
                <BaseNavigationMenu.Icon className="inline-flex text-fg-secondary transition-transform duration-150 data-popup-open:rotate-180 motion-reduce:transition-none [&_svg]:size-3.5">
                  <ChevronDown aria-hidden="true" />
                </BaseNavigationMenu.Icon>
              </BaseNavigationMenu.Trigger>
              <BaseNavigationMenu.Content className="w-72 max-w-(--available-width)">
                <ul className="m-0 grid list-none gap-0.5 p-0">
                  {item.links.map((link) => (
                    <li key={link.label}>
                      <BaseNavigationMenu.Link
                        {...(link.href ? { href: link.href } : {})}
                        {...(link.render ? { render: link.render } : {})}
                        {...(link.current ? { active: true } : {})}
                        className={PANEL_LINK}
                      >
                        <span className="font-medium text-fg">{link.label}</span>
                        {link.description ? (
                          <span className="text-caption text-fg-secondary">{link.description}</span>
                        ) : null}
                      </BaseNavigationMenu.Link>
                    </li>
                  ))}
                </ul>
              </BaseNavigationMenu.Content>
            </>
          ) : (
            <BaseNavigationMenu.Link
              {...(item.href ? { href: item.href } : {})}
              {...(item.render ? { render: item.render } : {})}
              {...(item.current ? { active: true } : {})}
              className={TOP_LEVEL}
            >
              {item.label}
            </BaseNavigationMenu.Link>
          )}
        </BaseNavigationMenu.Item>
      ))}
    </BaseNavigationMenu.List>
    <BaseNavigationMenu.Portal>
      <BaseNavigationMenu.Positioner className={popup.positioner} sideOffset={8} align="start" collisionPadding={8}>
        <BaseNavigationMenu.Popup className={cn(popup.popup, "p-1.5")}>
          <BaseNavigationMenu.Viewport />
        </BaseNavigationMenu.Popup>
      </BaseNavigationMenu.Positioner>
    </BaseNavigationMenu.Portal>
  </BaseNavigationMenu.Root>
);
