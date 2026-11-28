"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "../../utils/cn";
import { Button } from "../Button/Button";

/** The texts of the snippet. The design system has no i18n, so the caller supplies them. */
export interface CodeSnippetLabels {
  /** Accessible name of the copy button, e.g. "Copy code". */
  copy: string;
  /** Announced, and shown as the button's name, after the code was copied, e.g. "Copied". */
  copied: string;
}

export interface CodeSnippetProps {
  /** The code or command, as text. Line breaks are kept. */
  code: string;
  /** Needed for the copy button; leave it out for a snippet with no button. */
  labels?: CodeSnippetLabels | undefined;
  /** "block" (default) is a box of its own; "inline" sits in a line of text, with no copy button. */
  variant?: "block" | "inline" | undefined;
  /** The language, e.g. "tsx": it is written on the element as `data-language` for the app's own highlighter. */
  language?: string | undefined;
  /** How long "Copied" shows, in milliseconds. Default 2000. */
  copiedDuration?: number | undefined;
  className?: string | undefined;
}

/**
 * Code or a command in the system's monospace, with a button that copies it. A long line scrolls sideways (the
 * box takes the keyboard focus then, so the keys scroll it); the text is plain, for the app to colour if it wants.
 * Inline, it is a `<code>` in a sentence.
 */
export const CodeSnippet = ({
  code,
  labels,
  variant = "block",
  language,
  copiedDuration = 2000,
  className,
}: CodeSnippetProps) => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
    },
    [],
  );

  if (variant === "inline") {
    return (
      <code
        className={cn("rounded-sm bg-subtle px-1.5 py-0.5 font-mono text-[0.9em] text-fg", className)}
        {...(language ? { "data-language": language } : {})}
      >
        {code}
      </code>
    );
  }

  const copy = () => {
    // Where the clipboard is not allowed (an insecure page, a refusal) nothing is copied and nothing is claimed. An
    // insecure (http) page has no `navigator.clipboard` at all, despite its type.
    const clipboard = navigator.clipboard as Clipboard | undefined;
    if (!clipboard) return;
    void clipboard.writeText(code).then(
      () => {
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          setCopied(false);
        }, copiedDuration);
        return undefined;
      },
      () => undefined,
    );
  };

  return (
    <div className={cn("relative rounded-md border border-line bg-subtle", className)}>
      <pre
        // A line wider than the box scrolls it; the focus lets the keys do that.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scrollable region must be keyboard-focusable
        tabIndex={0}
        className={cn(
          "m-0 overflow-x-auto p-3 font-mono text-caption leading-[1.6] text-fg outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset",
          labels && "pe-12",
        )}
      >
        <code {...(language ? { "data-language": language } : {})}>{code}</code>
      </pre>
      {labels ? (
        <>
          <Button
            variant="subtle"
            size="small"
            className="absolute end-1.5 top-1.5"
            aria-label={copied ? labels.copied : labels.copy}
            icon={copied ? <Check /> : <Copy />}
            onClick={copy}
          />
          <span role="status" className="sr-only">
            {copied ? labels.copied : ""}
          </span>
        </>
      ) : null}
    </div>
  );
};
