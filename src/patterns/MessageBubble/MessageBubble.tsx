"use client";

import type { ReactNode } from "react";
import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { Bot, User } from "lucide-react";
import { getInitials } from "../../components/Avatar/Avatar";
import { cn } from "../../utils/cn";

/** Sender role determining default visual alignment and avatar style. */
export type MessageRole = "user" | "assistant" | "system";

export interface MessageBubbleProps {
  /** Message sender determining default visual alignment and avatar style (`"user"`, `"assistant"`, or `"system"`). Default `"assistant"`. */
  sender?: MessageRole | undefined;
  /** Bubble alignment: `"auto"` derives from `sender` (`user` → end, `system` → center, `assistant` → start). */
  align?: "auto" | "start" | "end" | "center" | undefined;
  /** Optional sender display name shown above the bubble. */
  author?: string | undefined;
  /** Optional formatted timestamp shown beside `author`. */
  timestamp?: string | undefined;
  /** Image URL for the sender avatar (renders `Avatar` with automatic initials fallback on load error). */
  avatarSrc?: string | undefined;
  /** Accessible `alt` text for `avatarSrc` (defaults to `author`). */
  avatarAlt?: string | undefined;
  /** Full name used for `Avatar` initials fallback when `avatarSrc` fails to load. */
  avatarName?: string | undefined;
  /** Short initials text rendered inside the avatar circle when `avatarSrc` is omitted. */
  avatarText?: string | undefined;
  /** Displays the sender avatar beside non-centered bubbles. Default `true`. */
  showAvatar?: boolean | undefined;
  /** Shows an animated streaming cursor and sets `aria-busy="true"` while tokens are arriving. Default `false`. */
  streaming?: boolean | undefined;
  /** Message body content. */
  children: ReactNode;
  /** Optional action buttons rendered below the bubble (e.g. Copy, Regenerate, Feedback). */
  actions?: ReactNode | undefined;
  /** Extra classes on the `<article>` element, merged last. */
  className?: string | undefined;
}

/**
 * Role-aware chat message bubble (`user`, `assistant`, or `system`) for AI and standard messaging interfaces,
 * with image/initials/icon avatars, explicit alignment, author header, timestamp, streaming cursor, and footer
 * actions.
 */
export const MessageBubble = ({
  sender = "assistant",
  align = "auto",
  author,
  timestamp,
  avatarSrc,
  avatarAlt,
  avatarName,
  avatarText,
  showAvatar = true,
  streaming = false,
  children,
  actions,
  className,
}: MessageBubbleProps) => {
  const effectiveAlign: "start" | "end" | "center" =
    align !== "auto" ? align : sender === "user" ? "end" : sender === "system" ? "center" : "start";

  const bubbleClass =
    effectiveAlign === "end"
      ? "rounded-xl rounded-ee-sm bg-primary px-4 py-2.5 text-on-primary shadow-sm"
      : effectiveAlign === "center"
        ? "rounded-pill border border-line bg-subtle px-3 py-1 text-caption text-fg-secondary"
        : "rounded-xl rounded-es-sm border border-line bg-surface px-4 py-2.5 text-fg shadow-sm";

  return (
    <article
      data-sender={sender}
      data-align={effectiveAlign}
      aria-busy={streaming || undefined}
      className={cn(
        "flex w-full gap-3",
        effectiveAlign === "end" ? "flex-row-reverse" : "flex-row",
        effectiveAlign === "center" && "justify-center",
        className,
      )}
    >
      {effectiveAlign !== "center" && showAvatar ? (
        avatarSrc ? (
          <BaseAvatar.Root
            className={cn(
              "mt-0.5 inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-pill text-caption font-semibold select-none",
              effectiveAlign === "end" ? "bg-primary text-on-primary" : "bg-primary-light text-primary-text",
            )}
          >
            <BaseAvatar.Image src={avatarSrc} alt={avatarAlt ?? author ?? ""} className="size-full object-cover" />
            <BaseAvatar.Fallback className="inline-flex size-full items-center justify-center">
              {getInitials(avatarName ?? avatarText ?? author ?? "") ||
                (effectiveAlign === "end" ? (
                  <User aria-hidden="true" className="size-4" />
                ) : (
                  <Bot aria-hidden="true" className="size-4" />
                ))}
            </BaseAvatar.Fallback>
          </BaseAvatar.Root>
        ) : (
          <span
            aria-hidden="true"
            className={cn(
              "mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-pill border text-caption font-semibold",
              effectiveAlign === "end"
                ? "border-primary/30 bg-primary text-on-primary"
                : "border-line bg-subtle text-primary-text",
            )}
          >
            {avatarText ? (
              avatarText
            ) : effectiveAlign === "end" ? (
              <User aria-hidden="true" className="size-4" />
            ) : (
              <Bot aria-hidden="true" className="size-4" />
            )}
          </span>
        )
      ) : null}

      <div
        className={cn(
          "flex max-w-[85%] min-w-0 flex-col gap-1",
          effectiveAlign === "end"
            ? "items-end"
            : effectiveAlign === "center"
              ? "max-w-full items-center"
              : "items-start",
        )}
      >
        {author || timestamp ? (
          <div className="flex items-center gap-2 px-1 text-micro text-fg-tertiary">
            {author ? <span className="font-semibold text-fg-secondary">{author}</span> : null}
            {timestamp ? <time className="tabular-nums">{timestamp}</time> : null}
          </div>
        ) : null}

        <div className={bubbleClass}>
          <div className="min-w-0 text-body-sm leading-[1.625] wrap-break-word">{children}</div>
          {streaming ? (
            <span
              aria-hidden="true"
              className="ms-1 inline-block h-3.5 w-1.5 animate-pulse rounded-sm bg-current align-middle motion-reduce:animate-none"
            />
          ) : null}
        </div>

        {actions ? <div className="flex items-center gap-1">{actions}</div> : null}
      </div>
    </article>
  );
};
