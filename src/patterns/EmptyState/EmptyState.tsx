"use client";

import type { ReactNode } from "react";
import { Search } from "lucide-react";
import { IconTile } from "../../components/IconTile/IconTile";
import { StateIcon } from "../../components/StateIcon/StateIcon";
import type { ToneName } from "../../types/tone";
import { cn } from "../../utils/cn";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  tone?: ToneName;
  /** An optional call to action, e.g. a "Clear filters" button. */
  action?: ReactNode;
  /** "assertive" announces the state at once, for a failure; the default waits for a pause. */
  announce?: "polite" | "assertive";
  /**
   * "page" fills a page or a card: an icon on a large disc. "inline" sits in a
   * table's place (Figma's empty row): a small teal tile, a 13px title, one line.
   */
  variant?: "page" | "inline";
  className?: string;
}

/**
 * What a view shows when it has nothing to show: a title, an optional line, an icon and a call to action. It is a
 * live region, polite by default and assertive with `announce` for a failure. `variant="inline"` is the compact form
 * for a table's empty row.
 */
export const EmptyState = ({
  title,
  description,
  icon = <Search />,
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
      {isInline ? (
        <IconTile icon={icon} size="small" className="mb-2.5" />
      ) : (
        <StateIcon icon={icon} tone={tone} />
      )}
      <p className={cn("m-0", isInline ? "text-body-sm font-semibold text-fg-body" : "mt-3 text-body-sm font-bold text-fg")}>
        {title}
      </p>
      {description ? (
        <p className={cn("m-0", isInline ? "mt-1.25 text-body-sm text-fg-secondary" : "max-w-xs text-tiny text-fg-secondary")}>
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
};
