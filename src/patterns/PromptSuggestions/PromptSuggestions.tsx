"use client";

import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "../../utils/cn";

/** A starter or follow-up prompt item shown by `PromptSuggestions`. */
export interface PromptSuggestion {
  /** Stable unique identifier for the suggestion. */
  id: string;
  /** Visible title shown on the pill or card. */
  label: string;
  /** Optional secondary description rendered in `"cards"` layout. */
  description?: string | undefined;
  /** Optional full prompt text passed to `onSelect` (defaults to `label` when omitted). */
  prompt?: string | undefined;
  /** Optional icon rendered before `label` (defaults to a sparkles glyph). */
  icon?: ReactNode | undefined;
  /** Disables clicking this suggestion when `true`. */
  disabled?: boolean | undefined;
}

export interface PromptSuggestionsProps {
  /** Starter or follow-up prompt suggestions to render. */
  items: readonly PromptSuggestion[];
  /** Called with the clicked suggestion item and its resolved prompt string. */
  onSelect: (suggestion: PromptSuggestion, prompt: string) => void;
  /** Layout variant: compact `"pills"` strip or two-column `"cards"` grid. Default `"pills"`. */
  variant?: "pills" | "cards" | undefined;
  /** Accessible name describing the suggestion list. */
  "aria-label"?: string | undefined;
  /** Extra classes on the list container, merged last. */
  className?: string | undefined;
}

/**
 * Clickable starter prompt pills or cards for AI chat empty states and follow-up suggestions.
 */
export const PromptSuggestions = ({
  items,
  onSelect,
  variant = "pills",
  "aria-label": ariaLabel,
  className,
}: PromptSuggestionsProps) => (
  <div
    role="list"
    aria-label={ariaLabel}
    className={cn(
      variant === "cards" ? "grid grid-cols-1 gap-2 sm:grid-cols-2" : "flex flex-wrap items-center gap-2",
      className,
    )}
  >
    {items.map((item) => (
      <div key={item.id} role="listitem" className={variant === "cards" ? "block" : "inline-flex"}>
        <button
          type="button"
          disabled={item.disabled ?? false}
          onClick={() => {
            if (!item.disabled) onSelect(item, item.prompt ?? item.label);
          }}
          className={cn(
            "inline-flex cursor-pointer items-start gap-2 border border-line bg-surface text-start transition-colors hover:border-primary hover:bg-primary-pale focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
            variant === "cards" ? "w-full rounded-lg px-3.5 py-3 shadow-sm" : "items-center rounded-pill px-3 py-1.5",
          )}
        >
          <span
            aria-hidden="true"
            className={cn("inline-flex shrink-0 text-primary-text [&_svg]:size-4", variant === "cards" && "mt-0.5")}
          >
            {item.icon ?? <Sparkles />}
          </span>
          <span className="flex min-w-0 flex-col text-start">
            <span className="truncate text-caption font-medium text-fg">{item.label}</span>
            {variant === "cards" && item.description ? (
              <span className="mt-0.5 text-micro text-fg-secondary">{item.description}</span>
            ) : null}
          </span>
        </button>
      </div>
    ))}
  </div>
);
