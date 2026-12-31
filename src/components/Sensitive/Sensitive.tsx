"use client";

import type { ReactNode } from "react";
import { useControllableState } from "../../hooks/useControllableState";
import { cn } from "../../utils/cn";

export interface SensitiveProps {
  /** Content to mask behind a blur filter (e.g. financial balances, account numbers, PII). */
  children: ReactNode;
  /** Activates masking when `true`. Default `true`. */
  masked?: boolean | undefined;
  /** Renders an accessible toggle button so the user can click or press Enter/Space to reveal the content. Default `false`. */
  revealOnClick?: boolean | undefined;
  /** Controlled reveal state when `revealOnClick` is enabled. */
  revealed?: boolean | undefined;
  /** Initial reveal state when uncontrolled. Default `false`. */
  defaultRevealed?: boolean | undefined;
  /** Called with the next reveal state when toggled. */
  onRevealedChange?: ((revealed: boolean) => void) | undefined;
  /** Accessible name for the reveal button when `revealOnClick` is true. */
  "aria-label"?: string | undefined;
  /** Extra classes on the root element, merged last. */
  className?: string | undefined;
}

/**
 * Masks sensitive financial balances or personally identifiable information behind a visual blur filter, with
 * an optional click- and keyboard-accessible reveal toggle.
 */
export const Sensitive = ({
  children,
  masked = true,
  revealOnClick = false,
  revealed,
  defaultRevealed = false,
  onRevealedChange,
  "aria-label": ariaLabel,
  className,
}: SensitiveProps) => {
  const [isRevealed, setIsRevealed] = useControllableState({
    value: revealed,
    defaultValue: defaultRevealed,
    onValueChange: onRevealedChange,
  });

  const interactive = masked && revealOnClick;
  const isBlurred = masked && !isRevealed;

  if (interactive) {
    return (
      <button
        type="button"
        aria-pressed={isRevealed}
        data-sensitive={isBlurred ? "" : undefined}
        onClick={() => {
          setIsRevealed((previous) => !previous);
        }}
        className={cn(
          "inline-flex cursor-pointer items-center rounded-sm border-0 bg-transparent p-0 text-inherit [font:inherit] focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none",
          className,
        )}
      >
        {ariaLabel ? <span className="sr-only">{isBlurred ? ariaLabel : `${ariaLabel}: `}</span> : null}
        <span
          aria-hidden={isBlurred || undefined}
          className={cn("inline-block transition-[filter] duration-150", isBlurred && "blur-[5px] select-none")}
        >
          {children}
        </span>
      </button>
    );
  }

  return (
    <span
      data-sensitive={isBlurred ? "" : undefined}
      className={cn("inline-block transition-[filter] duration-150", isBlurred && "blur-[5px] select-none", className)}
    >
      {children}
    </span>
  );
};
