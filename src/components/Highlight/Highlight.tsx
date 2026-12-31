"use client";

import { Fragment } from "react";
import { cn } from "../../utils/cn";

export interface HighlightProps {
  /** Plain text string to search and render. */
  text: string;
  /** Substring to highlight inside `text`. Whitespace-only or empty queries render `text` unchanged. */
  query: string;
  /** Match case sensitively when `true`. Default `false`. */
  caseSensitive?: boolean | undefined;
  /** Extra classes applied to every matched `<mark>` element, merged last. */
  highlightClassName?: string | undefined;
  /** Extra classes applied to the wrapper `<span>`. */
  className?: string | undefined;
}

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Highlights query substrings inside a plain text string using safe React `<mark>` elements (zero HTML
 * injection, regex-escaped, SSR-safe).
 */
export const Highlight = ({ text, query, caseSensitive = false, highlightClassName, className }: HighlightProps) => {
  const trimmed = query.trim();
  if (!trimmed) {
    return <span className={className}>{text}</span>;
  }

  const pattern = new RegExp(`(${escapeRegExp(trimmed)})`, caseSensitive ? "g" : "gi");
  const parts = text.split(pattern);

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (!part) return null;
        return index % 2 === 1 ? (
          <mark
            key={`${String(index)}-${part}`}
            className={cn("rounded-sm bg-warning-wash px-0.5 text-fg", highlightClassName)}
          >
            {part}
          </mark>
        ) : (
          <Fragment key={`${String(index)}-${part}`}>{part}</Fragment>
        );
      })}
    </span>
  );
};
