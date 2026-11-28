"use client";

import type { ReactNode } from "react";
import { cn } from "../../utils/cn";
import type { ToneName } from "../../types/tone";

export interface TimelineEvent {
  id: string;
  /** What happened: "Order shipped". */
  title: string;
  /** More about it. */
  description?: ReactNode | undefined;
  /** When, as the person reads it: "Today, 14:05". */
  time?: string | undefined;
  /** The same moment for machines, a date or date and time: "2026-10-24T14:05". Written on the `<time>` element. */
  dateTime?: string | undefined;
  /** Colours the event's dot: success for what went well, error for a failure. Neutral if omitted. */
  tone?: ToneName | undefined;
  /** A glyph in the dot, sized by the dot. Without one the dot is a plain mark. */
  icon?: ReactNode | undefined;
}

export interface TimelineProps {
  /** The events in the order they are shown: newest first or oldest first is the caller's. */
  events: readonly TimelineEvent[];
  /** Accessible name of the list, e.g. "Order history". */
  "aria-label": string;
  className?: string | undefined;
}

const DOT: Record<ToneName, string> = {
  neutral: "bg-neutral-tint text-neutral-text border-neutral-border",
  info: "bg-info-tint text-info-text border-info-border",
  success: "bg-success-tint text-success-text border-success-border",
  warning: "bg-warning-tint text-warning-text border-warning-border",
  error: "bg-error-tint text-error-text border-error-border",
  pending: "bg-pending-tint text-pending-text border-pending-border",
  reserved: "bg-reserved-tint text-reserved-text border-reserved-border",
};

/**
 * Events in the order they happened, joined by a line, each with a dot, a title, the time and a description. An
 * ordered list, so a screen reader counts the events. The caller sorts the events.
 */
export const Timeline = ({ events, "aria-label": ariaLabel, className }: TimelineProps) => (
  <ol aria-label={ariaLabel} className={cn("m-0 flex list-none flex-col p-0", className)}>
    {events.map((event, index) => (
      <li key={event.id} className="relative flex gap-3 pb-6 last:pb-0">
        {index < events.length - 1 ? (
          <span aria-hidden="true" className="absolute start-[9.5px] top-5 bottom-0 w-px bg-line" />
        ) : null}
        <span
          aria-hidden="true"
          className={cn(
            "mt-0.5 box-border inline-flex size-5 shrink-0 items-center justify-center rounded-full border [&_svg]:size-3",
            DOT[event.tone ?? "neutral"],
          )}
        >
          {event.icon ?? <span className="size-1.5 rounded-full bg-current" />}
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-body-sm font-medium text-fg">{event.title}</span>
          {event.time ? (
            <time {...(event.dateTime ? { dateTime: event.dateTime } : {})} className="text-caption text-fg-secondary">
              {event.time}
            </time>
          ) : null}
          {event.description ? <div className="text-body-sm text-fg-body">{event.description}</div> : null}
        </div>
      </li>
    ))}
  </ol>
);
