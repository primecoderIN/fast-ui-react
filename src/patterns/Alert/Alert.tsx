"use client";

import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";

export type AlertTone = "success" | "warning" | "error" | "info";

const ICONS: Record<AlertTone, ReactNode> = {
  success: <CircleCheck aria-hidden="true" />,
  warning: <TriangleAlert aria-hidden="true" />,
  error: <CircleAlert aria-hidden="true" />,
  info: <Info aria-hidden="true" />,
};

/** Figma's alert: `flex gap-3 p-4` on a 12px radius, the tone's wash and border. */
const alertVariants = cva("flex gap-3 rounded-lg border p-4 text-fg", {
  variants: {
    tone: {
      success: "border-success-border bg-success-wash",
      warning: "border-warning-border bg-warning-wash",
      error: "border-error-border bg-error-wash",
      info: "border-info-border bg-info-wash",
    },
  },
});

/** The icon takes the tone's solid colour, the action link its text colour. */
const ICON_TONE: Record<AlertTone, string> = {
  success: "text-success-solid",
  warning: "text-warning-solid",
  error: "text-error-solid",
  info: "text-info-solid",
};

const ACTION_TONE: Record<AlertTone, string> = {
  success: "text-success-text",
  warning: "text-warning-text",
  error: "text-error-text",
  info: "text-info-text",
};

type CloseProps =
  | {
      /** Adds a close button. */
      onClose: () => void;
      /** Accessible name of the close button. */
      closeLabel: string;
    }
  | { onClose?: undefined; closeLabel?: undefined };

export type AlertProps = {
  /**
   * The colour, the icon and the live region: "error" is an alert (`role="alert"`), announced when it appears;
   * the others are status regions (`role="status"`).
   */
  tone: AlertTone;
  /** The message, in a line, e.g. "Changes saved". */
  title: string;
  /** More detail under the title. */
  description?: ReactNode | undefined;
  /** An optional inline link under the description. */
  action?: { label: string; onClick: () => void } | undefined;
  /** Classes for the outer element, e.g. a margin. */
  className?: string | undefined;
} & CloseProps;

/**
 * An inline notification: icon, title, description, an optional action and a close button. An error alert is
 * announced when it appears (`role="alert"`). The other tones are status regions (`role="status"`): a change to
 * their text while they are shown is announced at the next pause, but one that appears with its text is often not
 * announced at all. For a message that must be heard as it happens (a save that worked), keep the Alert on the
 * page and change its text, or say it in another region that is already there.
 */
export const Alert = ({
  tone,
  title,
  description,
  action,
  onClose,
  closeLabel,
  className,
}: AlertProps) => (
  <div role={tone === "error" ? "alert" : "status"} className={cn(alertVariants({ tone }), className)}>
    <span className={cn("inline-flex shrink-0 text-[18px]", ICON_TONE[tone])}>{ICONS[tone]}</span>
    <div className="flex min-w-0 flex-1 flex-col items-start">
      <span className="text-body-sm font-semibold text-fg">{title}</span>
      {description ? (
        <span className="mt-0.5 text-caption font-normal text-fg-secondary">{description}</span>
      ) : null}
      {action ? (
        <button
          type="button"
          className={cn(
            "mt-2 rounded-sm border-0 bg-transparent p-0 text-tiny font-semibold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
            ACTION_TONE[tone],
          )}
          onClick={action.onClick}
        >
          {action.label}
        </button>
      ) : null}
    </div>
    {onClose ? (
      <button
        type="button"
        aria-label={closeLabel}
        className="-m-1 inline-flex shrink-0 self-start rounded-sm border-0 bg-transparent p-1 text-fg-secondary transition-colors duration-150 ease-standard hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        onClick={onClose}
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    ) : null}
  </div>
);
