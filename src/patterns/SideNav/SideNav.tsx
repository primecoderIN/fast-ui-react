"use client";

import { useId, useState, type ReactElement, type ReactNode } from "react";
import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";
import { Link } from "../../components/Link/Link";
import { Tooltip } from "../../components/Tooltip/Tooltip";

/** An item that goes somewhere or does something; the part of a group's item that has no `children`. */
export interface SideNavLeaf {
  /** Identifies the item: `current` is the `id` of the one that is open. */
  id: string;
  label: string;
  /** A glyph before the label. In the collapsed bar it is all that shows, so give one to every top-level item. */
  icon?: ReactNode | undefined;
  href?: string | undefined;
  /** The app's router link, `<RouterLink to="/orders" />`, to render in place of the plain `<a>`. */
  render?: ReactElement | undefined;
  /** For an item with neither `href` nor `render`: it is a button, and this is what it does. */
  onSelect?: (() => void) | undefined;
  /** At the end of the row, e.g. a count of new orders. Hidden in the collapsed bar. */
  badge?: ReactNode | undefined;
}

export interface SideNavItem extends SideNavLeaf {
  /** Makes the item a button that opens a list of these (one level; they cannot have their own). */
  children?: readonly SideNavLeaf[] | undefined;
}

export interface SideNavSection {
  id: string;
  /** A small heading over the section's items. Leave it out for a section with none. */
  label?: string | undefined;
  items: readonly SideNavItem[];
}

export interface SideNavProps {
  sections: readonly SideNavSection[];
  /** The `id` of the item for the page the person is on: it is highlighted and gets `aria-current="page"`. */
  current?: string | undefined;
  /**
   * Show only the icons: a narrow bar, each item named by a tooltip (and, for a screen reader, by its label). A
   * group's list does not fit there, so choosing a group calls `onExpandRequest`.
   */
  collapsed?: boolean | undefined;
  /** Called when a group is chosen in the collapsed bar: expand the bar. */
  onExpandRequest?: (() => void) | undefined;
  /** Called after an item is chosen, e.g. to close a drawer the navigation sits in. */
  onNavigate?: (() => void) | undefined;
  /** Accessible name of the navigation, e.g. "Main". */
  "aria-label": string;
  className?: string | undefined;
}

const ROW = cn(
  "group/row flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-md border-0 bg-transparent px-3 text-start text-body-sm font-medium text-fg-body no-underline outline-none",
  "transition-colors duration-150 ease-standard hover:bg-subtle hover:text-fg hover:no-underline focus-visible:no-underline",
  "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset",
  "aria-[current=page]:bg-primary-light aria-[current=page]:text-primary-text data-current:text-primary-text",
  "[&_svg]:size-4.5 [&_svg]:shrink-0",
);

const hasCurrent = (item: SideNavItem, current: string | undefined): boolean =>
  current !== undefined && (item.id === current || (item.children?.some((child) => child.id === current) ?? false));

/**
 * A group in the expanded bar: a button that opens and closes its list. It starts open when the current page is in
 * it, and opens again whenever `current` moves to a page in it (a route change), so the current link is never
 * hidden; in between, the person opens and closes it as they like.
 */
const SideNavGroup = ({
  item,
  current,
  children,
}: {
  item: SideNavItem;
  current: string | undefined;
  children: ReactNode;
}) => {
  const containsCurrent = hasCurrent(item, current);
  const [open, setOpen] = useState(containsCurrent);
  const [seenCurrent, setSeenCurrent] = useState(current);
  // Adjusted while rendering, not in an effect, so the list is open in the same paint as the new current link.
  if (current !== seenCurrent) {
    setSeenCurrent(current);
    if (containsCurrent) setOpen(true);
  }

  return (
    <Collapsible.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
      }}
    >
      <Collapsible.Trigger className={cn(ROW, "group/trigger")} {...(containsCurrent ? { "data-current": "" } : {})}>
        {item.icon}
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-fg-secondary transition-transform duration-200 ease-standard group-data-panel-open/trigger:rotate-180 motion-reduce:transition-none"
        />
      </Collapsible.Trigger>
      <Collapsible.Panel
        className={cn(
          "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-standard motion-reduce:transition-none",
          "data-ending-style:h-0 data-starting-style:h-0",
        )}
      >
        {children}
      </Collapsible.Panel>
    </Collapsible.Root>
  );
};

/**
 * The navigation down the side of an app: sections of items with glyphs, the page the person is on highlighted,
 * groups that open a list under them, and a collapsed form that is only icons. It is a `<nav>`; the current item
 * is `aria-current="page"`. Put it in AppShell, which gives it a column and turns it into a drawer on a narrow
 * screen.
 */
export const SideNav = ({
  sections,
  current,
  collapsed = false,
  onExpandRequest,
  onNavigate,
  "aria-label": ariaLabel,
  className,
}: SideNavProps) => {
  const idPrefix = useId();

  /** The row of an item that goes or does something. */
  const leaf = (item: SideNavLeaf, nested: boolean): ReactElement => {
    const content = (
      <>
        {nested ? null : item.icon}
        <span className={cn("min-w-0 flex-1 truncate", collapsed && "sr-only")}>{item.label}</span>
        {item.badge && !collapsed ? (
          <span className="shrink-0 text-caption text-fg-secondary">{item.badge}</span>
        ) : null}
      </>
    );
    const common = {
      className: cn(ROW, nested && "min-h-9 font-normal", collapsed && "justify-center px-0"),
      ...(current === item.id ? { "aria-current": "page" as const } : {}),
      onClick: () => {
        item.onSelect?.();
        onNavigate?.();
      },
    };
    const row =
      item.href || item.render ? (
        <Link
          tone="inherit"
          underline="hover"
          {...(item.href ? { href: item.href } : {})}
          {...(item.render ? { render: item.render } : {})}
          {...common}
        >
          {content}
        </Link>
      ) : (
        <button type="button" {...common}>
          {content}
        </button>
      );
    return collapsed ? (
      <Tooltip content={item.label} side="inline-end">
        {row}
      </Tooltip>
    ) : (
      row
    );
  };

  const entry = (item: SideNavItem): ReactElement => {
    if (!item.children) return <li key={item.id}>{leaf(item, false)}</li>;
    if (collapsed) {
      const containsCurrent = hasCurrent(item, current);
      const row = (
        <button
          type="button"
          className={cn(ROW, "justify-center px-0")}
          // The current page is in the group's list, which the collapsed bar does not show: the button says so.
          {...(containsCurrent ? { "data-current": "", "aria-current": "true" as const } : {})}
          onClick={() => {
            onExpandRequest?.();
          }}
        >
          {item.icon}
          <span className="sr-only">{item.label}</span>
        </button>
      );
      return (
        <li key={item.id}>
          <Tooltip content={item.label} side="inline-end">
            {row}
          </Tooltip>
        </li>
      );
    }
    return (
      <li key={item.id}>
        <SideNavGroup item={item} current={current}>
          <ul className="m-0 ms-5.5 mt-0.5 flex list-none flex-col gap-0.5 border-s border-line p-0 ps-2">
            {item.children.map((child) => (
              <li key={child.id}>{leaf(child, true)}</li>
            ))}
          </ul>
        </SideNavGroup>
      </li>
    );
  };

  return (
    <nav aria-label={ariaLabel} className={cn("flex min-h-0 flex-col gap-4 overflow-y-auto p-3", className)}>
      {sections.map((section, index) => {
        const headingId = `${idPrefix}-${section.id}`;
        return (
          <div key={section.id} className="flex flex-col gap-1">
            {section.label ? (
              collapsed ? (
                // The bar is too narrow for the heading: a rule marks where the section starts, and the label
                // stays the list's name.
                index > 0 ? (
                  <span aria-hidden="true" className="mx-2 h-px bg-line" />
                ) : null
              ) : (
                <p id={headingId} className="m-0 px-3 pb-1 text-tiny font-semibold text-fg-tertiary">
                  {section.label}
                </p>
              )
            ) : null}
            <ul
              {...(section.label && !collapsed ? { "aria-labelledby": headingId } : {})}
              {...(section.label && collapsed ? { "aria-label": section.label } : {})}
              className="m-0 flex list-none flex-col gap-0.5 p-0"
            >
              {section.items.map(entry)}
            </ul>
          </div>
        );
      })}
    </nav>
  );
};
