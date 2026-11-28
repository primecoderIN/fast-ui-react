"use client";

import type { ReactNode } from "react";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { cn } from "../../utils/cn";
import { toggleVariants } from "../ToggleButton/ToggleButton";

export interface ToggleGroupItem {
  value: string;
  /** The item's text. With `hideLabel` it is only the accessible name. */
  label: string;
  /** A glyph before the label (or instead of it, with `hideLabel`). */
  icon?: ReactNode | undefined;
  /** Show the glyph alone; the label stays the accessible name. */
  hideLabel?: boolean | undefined;
  disabled?: boolean | undefined;
}

export interface ToggleGroupProps {
  items: readonly ToggleGroupItem[];
  /** The `value`s of the pressed items. */
  value: readonly string[];
  /** Called with the `value`s of the pressed items. */
  onValueChange: (value: string[]) => void;
  /** Let several items be pressed at once (bold and italic). Otherwise pressing one releases the other. */
  multiple?: boolean | undefined;
  size?: "small" | "medium" | "large" | undefined;
  disabled?: boolean | undefined;
  /** Accessible name of the group, e.g. "Text style". */
  "aria-label": string;
  className?: string | undefined;
}

/**
 * Buttons joined in a row, each pressed or not. One at a time by default, any number with `multiple`; pressing
 * the pressed item releases it, so the value can be empty. For a choice that is always one of several, with the
 * arrow keys moving and choosing, see SegmentedControl. The arrow keys move between the items; Space or Enter
 * presses.
 */
export const ToggleGroup = ({
  items,
  value,
  onValueChange,
  multiple = false,
  size = "medium",
  disabled = false,
  "aria-label": ariaLabel,
  className,
}: ToggleGroupProps) => (
  <BaseToggleGroup
    value={value}
    onValueChange={(next) => {
      onValueChange(next);
    }}
    multiple={multiple}
    disabled={disabled}
    aria-label={ariaLabel}
    className={cn("inline-flex", className)}
  >
    {items.map((item) => (
      <Toggle
        key={item.value}
        value={item.value}
        disabled={item.disabled}
        {...(item.hideLabel ? { "aria-label": item.label } : {})}
        // Joined: square where two items meet, round at the two ends, one border between neighbours. A pressed item
        // is drawn over its neighbours, so its teal border shows whole, and the focused one over them all, so its
        // ring is not hidden under the next item.
        className={cn(
          toggleVariants({ size, iconOnly: item.hideLabel === true }),
          "rounded-none not-first:-ms-px first:rounded-s-md last:rounded-e-md focus-visible:z-2 data-pressed:z-1",
        )}
      >
        {item.icon}
        {item.hideLabel ? null : item.label}
      </Toggle>
    ))}
  </BaseToggleGroup>
);
