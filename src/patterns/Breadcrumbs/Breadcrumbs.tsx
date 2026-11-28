"use client";

import type { ReactElement } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "../../utils/cn";
import { Link } from "../../components/Link/Link";

export interface BreadcrumbItem {
  label: string;
  /** Where it goes. The last item is the current page and needs none. */
  href?: string | undefined;
  /** The app's router link, `<RouterLink to="/orders" />`, to render in place of the plain `<a>`. */
  render?: ReactElement | undefined;
}

export interface BreadcrumbsProps {
  /** The path from the top to the current page, in order. The last item is the current page. */
  items: readonly BreadcrumbItem[];
  /** Accessible name of the navigation, e.g. "Breadcrumb". */
  "aria-label": string;
  className?: string | undefined;
}

/**
 * The path to the current page: each ancestor a link, the page itself plain text marked `aria-current="page"`. It
 * is a `<nav>` with an ordered list, so a screen reader announces how many levels there are. The separator
 * points the way the page reads.
 */
export const Breadcrumbs = ({ items, "aria-label": ariaLabel, className }: BreadcrumbsProps) => (
  <nav aria-label={ariaLabel} className={className}>
    <ol className="m-0 flex list-none flex-wrap items-center gap-x-1.5 gap-y-1 p-0 text-body-sm">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <li key={`${item.label}-${String(index)}`} className="inline-flex items-center gap-1.5">
            {isLast ? (
              <span aria-current="page" className="font-medium text-fg">
                {item.label}
              </span>
            ) : item.href || item.render ? (
              <Link
                tone="inherit"
                {...(item.href ? { href: item.href } : {})}
                {...(item.render ? { render: item.render } : {})}
                className={cn("font-normal text-fg-secondary hover:text-fg")}
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-fg-secondary">{item.label}</span>
            )}
            {isLast ? null : (
              <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-fg-tertiary rtl:rotate-180" />
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);
