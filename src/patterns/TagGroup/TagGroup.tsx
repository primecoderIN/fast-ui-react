"use client";

import { X } from "lucide-react";
import { cn } from "../../utils/cn";

export interface TagGroupItem {
  id: string;
  label: string;
}

/** The texts the group shows and announces. The design system has no i18n, so the caller supplies them. */
export interface TagGroupLabels {
  /** A tag's accessible name as a remove button, e.g. `Remove filter ${label}`. */
  remove: (label: string) => string;
  /** With `onClearAll`, a "Clear all" button after the tags. */
  clearAll?: string;
}

export interface TagGroupProps {
  items: readonly TagGroupItem[];
  /** Accessible name of the list, e.g. "Active filters". */
  "aria-label": string;
  /** Called with a tag's id when its remove button is used. */
  onRemove: (id: string) => void;
  /** Called by the "Clear all" button, shown when this and `labels.clearAll` are given. */
  onClearAll?: () => void;
  labels: TagGroupLabels;
  className?: string;
}

/**
 * A named list of removable tags: light brand-tinted pills, each a button that removes its tag, and an optional
 * "Clear all". The applied filters of a list, the recipients of a message, chosen labels. Renders nothing when
 * there are no items.
 */
export const TagGroup = ({
  items,
  "aria-label": ariaLabel,
  onRemove,
  onClearAll,
  labels,
  className,
}: TagGroupProps) => {
  if (items.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label={ariaLabel}>
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className="inline-flex min-h-8 items-center gap-1.25 rounded-pill border-0 bg-primary-light ps-2.75 pe-2.25 text-caption whitespace-nowrap text-primary-text transition-colors duration-150 ease-standard hover:text-primary-text-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              aria-label={labels.remove(item.label)}
              onClick={() => {
                onRemove(item.id);
              }}
            >
              {item.label}
              <X aria-hidden="true" className="size-3.25" />
            </button>
          </li>
        ))}
      </ul>
      {onClearAll && labels.clearAll ? (
        <button
          type="button"
          className="rounded-sm border-0 bg-transparent p-0 text-caption text-fg-secondary transition-colors duration-150 ease-standard hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          onClick={onClearAll}
        >
          {labels.clearAll}
        </button>
      ) : null}
    </div>
  );
};
