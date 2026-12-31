"use client";

import { useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react";
import { ArrowDown } from "lucide-react";
import { cn } from "../../utils/cn";

/** Imperative handle exposed via `MessageScroller`'s `scrollerRef` prop. */
export interface MessageScrollerHandle {
  /** Smoothly scrolls the conversation viewport to the latest message (instant with reduced motion). */
  scrollToBottom: () => void;
}

export interface MessageScrollerProps {
  /** Conversation messages rendered inside the scrollable `role="log"` container. */
  children: ReactNode;
  /** Viewport height in pixels. Default `420`. */
  height?: number | undefined;
  /** Distance from the bottom edge in pixels within which the reader is considered at the latest message. Default `64`. */
  threshold?: number | undefined;
  /** Localized text and accessible name of the floating jump-to-latest button. Default `"Jump to latest"`. */
  jumpToLatestLabel?: string | undefined;
  /** Imperative handle exposing `scrollToBottom()`. */
  scrollerRef?: Ref<MessageScrollerHandle> | undefined;
  /** Accessible name of the conversation log region. */
  "aria-label"?: string | undefined;
  /** Extra classes on the outer frame, merged last. */
  className?: string | undefined;
}

/**
 * Conversation scroll viewport (`role="log"`, `aria-live="polite"`) that tracks whether the reader is near the
 * latest message and displays a localized floating jump-to-latest control when scrolled up.
 */
export const MessageScroller = ({
  children,
  height = 420,
  threshold = 64,
  jumpToLatestLabel = "Jump to latest",
  scrollerRef,
  "aria-label": ariaLabel,
  className,
}: MessageScrollerProps) => {
  const scrollElRef = useRef<HTMLDivElement>(null);
  const scrollingUntilRef = useRef(0);
  const [awayFromBottom, setAwayFromBottom] = useState(false);

  const scrollToBottom = () => {
    const el = scrollElRef.current;
    if (!el || typeof window === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    scrollingUntilRef.current = reduced ? 0 : Date.now() + 500;
    setAwayFromBottom(false);
    el.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  };

  useImperativeHandle(scrollerRef, () => ({ scrollToBottom }), []);

  const handleScroll = () => {
    const el = scrollElRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distance <= threshold) {
      scrollingUntilRef.current = 0;
      setAwayFromBottom(false);
      return;
    }
    if (Date.now() < scrollingUntilRef.current) return;
    setAwayFromBottom(true);
  };

  return (
    <div className={cn("relative flex flex-col overflow-hidden rounded-lg border border-line bg-page", className)}>
      <div
        ref={scrollElRef}
        role="log"
        // Scrollable log region must be keyboard-focusable so arrow/page keys scroll it.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        aria-live="polite"
        aria-label={ariaLabel}
        style={{ height }}
        onScroll={handleScroll}
        className="flex flex-col gap-3 overflow-y-auto p-4 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
      >
        {children}
      </div>

      {awayFromBottom ? (
        <button
          type="button"
          aria-label={jumpToLatestLabel}
          onClick={scrollToBottom}
          className="absolute inset-e-4 bottom-3 inline-flex cursor-pointer items-center gap-1.5 rounded-pill border border-line bg-surface px-3 py-1.5 text-caption font-semibold text-fg shadow-md transition-colors hover:border-primary hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
        >
          <ArrowDown aria-hidden="true" className="size-3.5" />
          <span>{jumpToLatestLabel}</span>
        </button>
      ) : null}
    </div>
  );
};
