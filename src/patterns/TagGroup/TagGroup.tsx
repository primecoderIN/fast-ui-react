"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { X } from "lucide-react";
import { cn } from "../../utils/cn";

export interface TagGroupItem {
  /** Tells the tag apart from the others; `onRemove` receives it. */
  id: string;
  /** The tag's text. */
  label: string;
}

/** The texts the group shows and announces. The design system has no i18n, so the caller supplies them. */
export interface TagGroupLabels {
  /** A tag's accessible name as a remove button, e.g. `Remove filter ${label}`. */
  remove: (label: string) => string;
  /** With `onClearAll`, a "Clear all" button after the tags. */
  clearAll?: string | undefined;
}

export interface TagGroupProps {
  /** The tags, in order. */
  items: readonly TagGroupItem[];
  /** Accessible name of the list, e.g. "Active filters". */
  "aria-label": string;
  /** Called with a tag's id when its remove button is used. */
  onRemove: (id: string) => void;
  /** Called by the "Clear all" button, shown when this and `labels.clearAll` are given. */
  onClearAll?: (() => void) | undefined;
  /** The remove buttons' names and the "Clear all" text. */
  labels: TagGroupLabels;
  /**
   * The element that takes the keyboard focus when the last tag goes (removed, or by Clear all), e.g. the field
   * or button that adds tags. The group renders nothing once it is empty, so without this the focus is lost to
   * the page, as it is whenever the focused element goes away.
   */
  emptyFocusRef?: RefObject<HTMLElement | null> | undefined;
  /** Classes for the outer element, e.g. a margin. */
  className?: string | undefined;
}

/** A control that had the focus when it was used, and the position of the tag to focus if it goes away. */
interface PendingFocus {
  from: HTMLElement;
  index: number;
}

/**
 * A named list of removable tags: light brand-tinted pills, each a button that removes its tag, and an optional
 * "Clear all". The applied filters of a list, the recipients of a message, chosen labels. Renders nothing when
 * there are no items.
 *
 * A remove button or Clear all that had the keyboard focus takes it away with itself, so once the app has
 * removed the tag the focus moves on: to the tag now in its place, to the one before when it was the last, and
 * to `emptyFocusRef` when none is left.
 */
export const TagGroup = ({
  items,
  "aria-label": ariaLabel,
  onRemove,
  onClearAll,
  labels,
  emptyFocusRef,
  className,
}: TagGroupProps) => {
  const list = useRef<HTMLUListElement | null>(null);
  const pendingFocus = useRef<PendingFocus | null>(null);

  // Runs when the app passes the tags again. A removal may come later (after a request), so this waits until the
  // control that had the focus is actually gone.
  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    if (!pending || pending.from.isConnected) return;
    pendingFocus.current = null;
    // Something else took the focus meanwhile (the app, or the user): leave it there.
    const active = document.activeElement;
    if (active && active !== document.body) return;
    const buttons = list.current ? [...list.current.querySelectorAll<HTMLButtonElement>("button")] : [];
    const target = buttons.length > 0 ? buttons[Math.min(pending.index, buttons.length - 1)] : emptyFocusRef?.current;
    target?.focus();
  }, [items, emptyFocusRef]);

  /** Notes where the focus goes if `control` is taken away, when it has the focus (a mouse click may not give it). */
  const holdFocus = (control: HTMLElement, index: number) => {
    pendingFocus.current = control === document.activeElement ? { from: control, index } : null;
  };

  if (items.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <ul ref={list} className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label={ariaLabel}>
        {items.map((item, index) => (
          <li key={item.id}>
            <button
              type="button"
              className="inline-flex min-h-8 items-center gap-1.25 rounded-pill border-0 bg-primary-light ps-2.75 pe-2.25 text-caption whitespace-nowrap text-primary-text transition-colors duration-150 ease-standard hover:text-primary-text-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              aria-label={labels.remove(item.label)}
              onClick={(event) => {
                holdFocus(event.currentTarget, index);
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
          onClick={(event) => {
            holdFocus(event.currentTarget, 0);
            onClearAll();
          }}
        >
          {labels.clearAll}
        </button>
      ) : null}
    </div>
  );
};
