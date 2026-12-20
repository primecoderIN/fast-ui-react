"use client";

import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { Bell, Check, CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { Button } from "../../components/Button/Button";
import { StateIcon } from "../../components/StateIcon/StateIcon";
import type { ToneName } from "../../types/tone";
import { cn } from "../../utils/cn";

export interface NotificationAction {
  /** Visible label of the inline action button. */
  label: string;
  /** Called when the action button is clicked. */
  onClick: () => void;
}

export interface NotificationItem {
  /** Stable identifier passed to `onRead` and `onDismiss`. */
  id: string;
  /** Headline of the notification. */
  title: string;
  /** Optional supporting details. */
  description?: string | undefined;
  /** Formatted time label, e.g. "2m ago" or "Yesterday". */
  timestamp?: string | undefined;
  /** Marks the row as unread with a tinted surface, dot indicator and bold title. */
  unread?: boolean | undefined;
  /** Semantic tone for the default icon when `leading` is omitted. */
  tone?: ToneName | undefined;
  /** Custom leading visual, e.g. an `Avatar` or `IconTile`. Overrides the default tone icon. */
  leading?: ReactNode | undefined;
  /** Optional action button displayed inside the row. */
  action?: NotificationAction | undefined;
}

/** Accessible names supplied by the app so the list carries no built-in text. */
export interface NotificationListLabels {
  /** Accessible name of the notification list, e.g. "Notifications". */
  list: string;
  /** Screen-reader text announcing unread items, e.g. "Unread". */
  unread: string;
  /** Accessible name for an unread item's mark-as-read button. Required to display the button when `onRead` is set. */
  markRead?: ((item: NotificationItem) => string) | undefined;
  /** Accessible name for each item's dismiss button. Required to display the button when `onDismiss` is set. */
  dismiss?: ((item: NotificationItem) => string) | undefined;
}

export interface NotificationListProps {
  /** Notifications in display order. */
  items: readonly NotificationItem[];
  /** Accessible names and screen-reader labels supplied by the app. */
  labels: NotificationListLabels;
  /** Called with a notification's `id` when marked as read. */
  onRead?: ((id: string) => void) | undefined;
  /** Called with a notification's `id` when dismissed. */
  onDismiss?: ((id: string) => void) | undefined;
  /** Content shown when `items` is empty, e.g. an `EmptyState`. */
  empty?: ReactNode | undefined;
  /** Draws a hairline rule between rows. Defaults to `true`. */
  dividers?: boolean | undefined;
  /** Element that receives keyboard focus if the last notification is dismissed. */
  emptyFocusRef?: RefObject<HTMLElement | null> | undefined;
  /** Classes for the outer list element. */
  className?: string | undefined;
}

const DEFAULT_TONE_ICON: Record<ToneName, ReactNode> = {
  success: <CircleCheck />,
  warning: <TriangleAlert />,
  error: <CircleAlert />,
  info: <Info />,
  neutral: <Bell />,
  pending: <Bell />,
  reserved: <Bell />,
};

interface PendingFocus {
  from: HTMLElement;
  kind: "dismiss" | "read";
  index: number;
}

/**
 * A persistent inbox-style list of notifications: read and unread rows, timestamps, optional actions, mark-as-read
 * and dismiss controls. Use Toast for transient confirmations that disappear on their own.
 *
 * When a focused dismiss or mark-as-read button leaves the DOM after the app updates `items`, focus moves cleanly to
 * the neighbouring control (or `emptyFocusRef` when the list becomes empty) instead of dropping to the page body.
 */
export const NotificationList = ({
  items,
  labels,
  onRead,
  onDismiss,
  empty,
  dividers = true,
  emptyFocusRef,
  className,
}: NotificationListProps) => {
  const listRef = useRef<HTMLUListElement>(null);
  const pendingFocus = useRef<PendingFocus | null>(null);

  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    if (!pending || pending.from.isConnected) return;
    pendingFocus.current = null;
    const active = document.activeElement;
    if (active && active !== document.body) return;

    const listEl = listRef.current;
    if (!listEl) {
      emptyFocusRef?.current?.focus();
      return;
    }

    if (pending.kind === "read") {
      const row = listEl.children.item(pending.index);
      const target = row?.querySelector<HTMLButtonElement>("button");
      if (target) {
        target.focus();
        return;
      }
    }

    const dismissButtons = [...listEl.querySelectorAll<HTMLButtonElement>("[data-notification-dismiss]")];
    if (dismissButtons.length > 0) {
      dismissButtons[Math.min(pending.index, dismissButtons.length - 1)]?.focus();
      return;
    }

    const fallbackButton = listEl.querySelector<HTMLButtonElement>("button");
    if (fallbackButton) {
      fallbackButton.focus();
      return;
    }

    emptyFocusRef?.current?.focus();
  }, [items, emptyFocusRef]);

  const holdFocus = (control: HTMLElement, kind: PendingFocus["kind"], index: number) => {
    pendingFocus.current = control === document.activeElement ? { from: control, kind, index } : null;
  };

  if (items.length === 0) {
    return empty ? <>{empty}</> : null;
  }

  return (
    <ul
      ref={listRef}
      aria-label={labels.list}
      className={cn(
        "m-0 flex list-none flex-col overflow-hidden rounded-lg border border-line bg-surface p-0",
        className,
      )}
    >
      {items.map((item, index) => {
        const showMarkRead = Boolean(item.unread && onRead && labels.markRead);
        const showDismiss = Boolean(onDismiss && labels.dismiss);
        const tone = item.tone ?? "info";

        return (
          <li
            key={item.id}
            data-unread={item.unread ? "" : undefined}
            className={cn(
              "flex items-start gap-3 px-4 py-3.5 text-start transition-colors duration-150",
              item.unread ? "bg-primary-pale" : "bg-surface",
              dividers && "border-b border-line last:border-b-0",
            )}
          >
            <span className="mt-0.5 inline-flex shrink-0">
              {item.leading ?? <StateIcon icon={DEFAULT_TONE_ICON[tone]} tone={tone} size="small" />}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <p
                  className={cn(
                    "m-0 flex items-center gap-2 text-body-sm",
                    item.unread ? "font-semibold text-fg" : "font-medium text-fg-body",
                  )}
                >
                  {item.unread ? (
                    <>
                      <span aria-hidden="true" className="inline-block size-2 shrink-0 rounded-full bg-primary" />
                      <span className="sr-only">{labels.unread}</span>
                    </>
                  ) : null}
                  <span>{item.title}</span>
                </p>
                {item.timestamp ? (
                  <span className="shrink-0 text-caption font-normal text-fg-secondary">{item.timestamp}</span>
                ) : null}
              </div>

              {item.description ? (
                <p className="m-0 mt-1 text-body-sm font-normal text-fg-secondary">{item.description}</p>
              ) : null}

              {item.action ? (
                <div className="mt-2.5">
                  <Button variant="secondary" size="small" onClick={item.action.onClick}>
                    {item.action.label}
                  </Button>
                </div>
              ) : null}
            </div>

            {showMarkRead || showDismiss ? (
              <div className="flex shrink-0 items-center gap-1">
                {showMarkRead && labels.markRead ? (
                  <Button
                    variant="icon"
                    size="small"
                    icon={<Check />}
                    aria-label={labels.markRead(item)}
                    onClick={(event) => {
                      holdFocus(event.currentTarget, "read", index);
                      onRead?.(item.id);
                    }}
                  />
                ) : null}
                {showDismiss && labels.dismiss ? (
                  <Button
                    variant="icon"
                    size="small"
                    icon={<X />}
                    data-notification-dismiss=""
                    aria-label={labels.dismiss(item)}
                    onClick={(event) => {
                      holdFocus(event.currentTarget, "dismiss", index);
                      onDismiss?.(item.id);
                    }}
                  />
                ) : null}
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
};
