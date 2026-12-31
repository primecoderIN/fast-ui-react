"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, WrapText } from "lucide-react";
import { cn } from "../../utils/cn";

/** Accessible texts for `CodeBlock` toolbar actions and live-region copy confirmation. */
export interface CodeBlockLabels {
  /** Label and accessible name of the copy button, e.g. `"Copy code"`. */
  copy: string;
  /** Shown and announced after copying succeeds, e.g. `"Copied"`. */
  copied: string;
  /** Accessible name of the word-wrap toggle button, e.g. `"Toggle word wrap"`. */
  toggleWrap: string;
}

/** Ready-made English labels for `CodeBlock`. Pass a translated `labels` object for other languages. */
export const ENGLISH_CODE_BLOCK_LABELS: CodeBlockLabels = {
  copy: "Copy code",
  copied: "Copied",
  toggleWrap: "Toggle word wrap",
};

export interface CodeBlockProps {
  /** Source code text. Line breaks are preserved. */
  code: string;
  /** Optional language badge shown in the header bar (e.g. `"tsx"`, `"bash"`). */
  language?: string | undefined;
  /** Optional filename shown at the start of the header bar. */
  filename?: string | undefined;
  /** Renders right-aligned tabular line numbers beside each line. Default `true`. */
  showLineNumbers?: boolean | undefined;
  /** 1-based line numbers highlighted with a primary accent bar and pale tint. */
  highlightLines?: readonly number[] | undefined;
  /** Initial word-wrap mode; users can toggle it via the wrap button. Default `false`. */
  wrap?: boolean | undefined;
  /** Shows the copy-to-clipboard button in the header bar. Default `true`. */
  copyable?: boolean | undefined;
  /** How long `"Copied"` remains active after copying, in milliseconds. Default `2000`. */
  copiedDuration?: number | undefined;
  /** Accessible labels for the toolbar buttons. Defaults to `ENGLISH_CODE_BLOCK_LABELS`. */
  labels?: CodeBlockLabels | undefined;
  /** Extra classes on the outer frame, merged last. */
  className?: string | undefined;
}

const EMPTY_HIGHLIGHT_LINES: readonly number[] = [];

/**
 * Multi-line source code viewer with language/filename header, optional line numbers, highlighted lines,
 * word-wrap toggle, and accessible clipboard copy button (always rendered `dir="ltr"`).
 */
export const CodeBlock = ({
  code,
  language,
  filename,
  showLineNumbers = true,
  highlightLines = EMPTY_HIGHLIGHT_LINES,
  wrap = false,
  copyable = true,
  copiedDuration = 2000,
  labels = ENGLISH_CODE_BLOCK_LABELS,
  className,
}: CodeBlockProps) => {
  const [copied, setCopied] = useState(false);
  const [wrapOverride, setWrapOverride] = useState<{ base: boolean; value: boolean } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const wrapped = wrapOverride && wrapOverride.base === wrap ? wrapOverride.value : wrap;

  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
    },
    [],
  );

  const lines = code.replace(/\r\n/g, "\n").split("\n");
  const highlighted = new Set(highlightLines);

  const copyCode = () => {
    const clipboard = navigator.clipboard as Clipboard | undefined;
    if (!clipboard) return;
    void clipboard.writeText(code).then(
      () => {
        setCopied(true);
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          setCopied(false);
        }, copiedDuration);
        return undefined;
      },
      () => undefined,
    );
  };

  return (
    <div className={cn("overflow-hidden rounded-lg border border-line bg-surface shadow-sm", className)}>
      <div className="flex items-center justify-between gap-2 border-b border-line bg-subtle px-3 py-2">
        <div className="flex min-w-0 items-center gap-2 text-caption">
          {filename ? <span className="truncate font-mono font-semibold text-fg">{filename}</span> : null}
          {language ? (
            <span className="rounded-sm bg-surface px-1.5 py-0.5 font-mono text-micro font-medium text-fg-secondary">
              {language}
            </span>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label={labels.toggleWrap}
            aria-pressed={wrapped}
            onClick={() => {
              setWrapOverride({ base: wrap, value: !wrapped });
            }}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-sm border border-transparent px-2 text-micro font-medium text-fg-secondary transition-colors hover:border-line hover:bg-surface hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            <WrapText aria-hidden="true" className="size-3.5" />
          </button>
          {copyable ? (
            <button
              type="button"
              aria-label={copied ? labels.copied : labels.copy}
              onClick={copyCode}
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-sm border border-line bg-surface px-2 text-micro font-medium text-fg-body transition-colors hover:border-primary hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              {copied ? (
                <Check aria-hidden="true" className="size-3.5" />
              ) : (
                <Copy aria-hidden="true" className="size-3.5" />
              )}
              <span>{copied ? labels.copied : labels.copy}</span>
            </button>
          ) : null}
        </div>
      </div>

      <div
        dir="ltr"
        // Scrollable code region must be keyboard-focusable so arrow keys scroll long lines.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="overflow-x-auto bg-page/60 py-3 font-mono text-caption leading-[1.625] text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
      >
        {lines.map((line, index) => {
          const lineNumber = index + 1;
          const isHighlighted = highlighted.has(lineNumber);
          return (
            <div
              key={lineNumber}
              data-highlighted={isHighlighted ? "" : undefined}
              className={cn("flex px-3", isHighlighted && "border-s-2 border-primary bg-primary-pale ps-2.5")}
            >
              {showLineNumbers ? (
                <span
                  aria-hidden="true"
                  className="me-4 w-8 shrink-0 text-end text-fg-tertiary tabular-nums select-none"
                >
                  {lineNumber}
                </span>
              ) : null}
              <code
                className={cn("min-w-0 flex-1", wrapped ? "wrap-break-word whitespace-pre-wrap" : "whitespace-pre")}
                {...(language ? { "data-language": language } : {})}
              >
                {line || " "}
              </code>
            </div>
          );
        })}
      </div>
      <span className="sr-only" aria-live="polite">
        {copied ? labels.copied : ""}
      </span>
    </div>
  );
};
