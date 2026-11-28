"use client";

import type { ReactNode } from "react";
import { Search } from "lucide-react";
import { IconTile } from "../../components/IconTile/IconTile";
import { StateIcon } from "../../components/StateIcon/StateIcon";
import type { ToneName } from "../../types/tone";
import { cn } from "../../utils/cn";

export interface EmptyStateProps {
  /** What the view has none of, e.g. "No projects yet". */
  title: string;
  /** A line under the title: why, or what to do next. */
  description?: string | undefined;
  /** The glyph on the disc or tile. Default a magnifying glass. */
  icon?: ReactNode | undefined;
  /** The disc's colour, for `variant="page"`. Default neutral. */
  tone?: ToneName | undefined;
  /** An optional call to action, e.g. a "Clear filters" button. */
  action?: ReactNode | undefined;
  /**
   * The live region it is. "polite" (default) is a status region (`role="status"`): a change to its text while it
   * is shown is announced at the next pause, but one that appears with its text is often not announced at all.
   * "assertive", for a failure, is an alert (`role="alert"`), which is announced when it appears.
   */
  announce?: "polite" | "assertive" | undefined;
  /**
   * "page" fills a page or a card: an icon on a large disc. "inline" sits in a
   * table's place (Figma's empty row): a small teal tile, a 13px title, one line.
   */
  variant?: "page" | "inline" | undefined;
  /** Classes for the outer element, e.g. a height. */
  className?: string | undefined;
}

const DEFAULT_ICON = <Search />;

/**
 * What a view shows when it has nothing to show: a title, an optional line, an icon and a call to action. It is a
 * status region by default and an alert with `announce="assertive"` for a failure. A status region that appears
 * with its text is often not announced, so where an empty result must be heard as it happens (a search that
 * found nothing), also say so in a region that is already on the page, such as a results count.
 * `variant="inline"` is the compact form for a table's empty row.
 */
export const EmptyState = ({
  title,
  description,
  icon = DEFAULT_ICON,
  tone = "neutral",
  action,
  announce = "polite",
  variant = "page",
  className,
}: EmptyStateProps) => {
  const isInline = variant === "inline";

  return (
    <div
      role={announce === "assertive" ? "alert" : "status"}
      className={cn(
        "flex flex-col items-center justify-center px-4 text-center",
        isInline ? "min-h-65 py-8" : "gap-1 py-12",
        className,
      )}
    >
      {isInline ? <IconTile icon={icon} size="small" className="mb-2.5" /> : <StateIcon icon={icon} tone={tone} />}
      <p
        className={cn(
          "m-0",
          isInline ? "text-body-sm font-semibold text-fg-body" : "mt-3 text-body-sm font-bold text-fg",
        )}
      >
        {title}
      </p>
      {description ? (
        <p
          className={cn(
            "m-0",
            isInline ? "mt-1.25 text-body-sm text-fg-secondary" : "max-w-xs text-tiny text-fg-secondary",
          )}
        >
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
};
