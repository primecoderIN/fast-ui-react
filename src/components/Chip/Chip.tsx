"use client";

import type { ReactNode } from "react";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { cva } from "class-variance-authority";
import { Check } from "lucide-react";
import { cn } from "../../utils/cn";

const chipVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-pill border border-line bg-surface font-medium whitespace-nowrap text-fg-body outline-none select-none",
    "transition-[color,background-color,border-color] duration-150 ease-standard",
    "not-data-disabled:hover:border-primary not-data-disabled:hover:text-primary-text",
    "data-pressed:border-primary data-pressed:bg-primary-light data-pressed:text-primary-text",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page",
    "data-disabled:cursor-not-allowed data-disabled:opacity-48",
  ],
  {
    variants: {
      size: {
        small: "h-7 px-2.5 text-caption [&_svg]:size-3.5",
        medium: "h-8.5 px-3.5 text-body-sm [&_svg]:size-3.75",
      },
    },
    defaultVariants: { size: "medium" },
  },
);

export interface ChipProps {
  /** Whether the chip is selected. */
  checked: boolean;
  /** Called with the new state when the person selects or deselects the chip. */
  onCheckedChange: (checked: boolean) => void;
  /** Visible text inside the chip. */
  children: ReactNode;
  /** Optional leading icon; replaces the default check mark when selected. */
  icon?: ReactNode | undefined;
  /** Shows a check mark before the label when selected and `icon` is omitted. Defaults to `true`. */
  showCheck?: boolean | undefined;
  /** `"small"` (28px) or `"medium"` (34px, default). */
  size?: "small" | "medium" | undefined;
  /** Disables interaction on the chip. */
  disabled?: boolean | undefined;
  /** Optional accessible name when `children` alone is not descriptive enough. */
  "aria-label"?: string | undefined;
  /** Extra classes for the pill button. */
  className?: string | undefined;
}

/**
 * A selectable pill for filters, categories or toggles. Exposes `aria-pressed` through Base UI Toggle. For choosing
 * one or several pills together, use ChipGroup.
 */
export const Chip = ({
  checked,
  onCheckedChange,
  children,
  icon,
  showCheck = true,
  size = "medium",
  disabled = false,
  "aria-label": ariaLabel,
  className,
}: ChipProps) => (
  <Toggle
    pressed={checked}
    onPressedChange={(next) => {
      onCheckedChange(next);
    }}
    disabled={disabled}
    {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
    className={cn(chipVariants({ size }), className)}
  >
    {icon ? (
      <span aria-hidden="true" className="inline-flex shrink-0">
        {icon}
      </span>
    ) : checked && showCheck ? (
      <Check aria-hidden="true" className="shrink-0" />
    ) : null}
    {children}
  </Toggle>
);

export interface ChipGroupItem {
  /** Stable identifier included in `value` when selected. */
  value: string;
  /** Visible label of the chip. */
  label: string;
  /** Optional icon before the label; replaces the default check mark when selected. */
  icon?: ReactNode | undefined;
  /** Disables only this chip. */
  disabled?: boolean | undefined;
}

export interface ChipGroupProps {
  /** Chips to render, in order. */
  items: readonly ChipGroupItem[];
  /** Selected chip `value`s. */
  value: readonly string[];
  /** Called with the updated list of selected `value`s. */
  onValueChange: (value: string[]) => void;
  /** Allow selecting several chips at once; otherwise selecting one deselects the rest. Defaults to `false`. */
  multiple?: boolean | undefined;
  /** Shows a check mark inside selected chips that do not pass their own `icon`. Defaults to `true`. */
  showCheck?: boolean | undefined;
  /** `"small"` (28px) or `"medium"` (34px, default). */
  size?: "small" | "medium" | undefined;
  /** Disables every chip in the group. */
  disabled?: boolean | undefined;
  /** Accessible name of the group, e.g. "Filter by status". */
  "aria-label"?: string | undefined;
  /** Id of an external label element naming the group (used inside a FieldFrame). */
  "aria-labelledby"?: string | undefined;
  /** Ids of description or error elements describing the group. */
  "aria-describedby"?: string | undefined;
  /** Called when focus leaves a chip. */
  onBlur?: (() => void) | undefined;
  /** Classes for the wrapping container. */
  className?: string | undefined;
}

/**
 * A wrapping set of selectable pill chips built on Base UI ToggleGroup. Arrow keys move between chips and Space or
 * Enter toggles the focused chip. Bound to react-hook-form, it is FormChipGroupField.
 */
export const ChipGroup = ({
  items,
  value,
  onValueChange,
  multiple = false,
  showCheck = true,
  size = "medium",
  disabled = false,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  onBlur,
  className,
}: ChipGroupProps) => (
  <BaseToggleGroup
    value={value}
    onValueChange={(next) => {
      onValueChange(next);
    }}
    multiple={multiple}
    disabled={disabled}
    {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
    {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
    {...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {})}
    className={cn("flex flex-wrap items-center gap-2", className)}
  >
    {items.map((item) => {
      const selected = value.includes(item.value);
      return (
        <Toggle
          key={item.value}
          value={item.value}
          disabled={item.disabled}
          onBlur={onBlur}
          className={chipVariants({ size })}
        >
          {item.icon ? (
            <span aria-hidden="true" className="inline-flex shrink-0">
              {item.icon}
            </span>
          ) : selected && showCheck ? (
            <Check aria-hidden="true" className="shrink-0" />
          ) : null}
          {item.label}
        </Toggle>
      );
    })}
  </BaseToggleGroup>
);
