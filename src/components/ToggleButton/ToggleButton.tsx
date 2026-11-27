"use client";

import type { ReactNode } from "react";
import { Toggle } from "@base-ui/react/toggle";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";

/**
 * A button that stays pressed: white with a grey border, teal and tinted while pressed. The sizes are Button's
 * (small 30px, medium 42px, large 48px). ToggleGroup builds its items from the same classes.
 */
export const toggleVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap rounded-md border border-line bg-surface font-semibold text-fg-body outline-none",
    "transition-[color,background-color,border-color] duration-150 ease-standard",
    "not-data-disabled:hover:border-primary not-data-disabled:hover:text-primary-text",
    "data-pressed:border-primary data-pressed:bg-primary-light data-pressed:text-primary-text",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page",
    "data-disabled:cursor-not-allowed data-disabled:opacity-48",
  ],
  {
    variants: {
      size: {
        small: "h-7.5 px-3 text-caption [&_svg]:size-3.75",
        medium: "h-10.5 px-4 text-body-sm [&_svg]:size-4.25",
        large: "h-12 px-5 text-body [&_svg]:size-4.5",
      },
      iconOnly: { true: "px-0", false: "" },
    },
    compoundVariants: [
      { iconOnly: true, size: "small", className: "w-7.5" },
      { iconOnly: true, size: "medium", className: "w-10.5" },
      { iconOnly: true, size: "large", className: "w-12" },
    ],
    defaultVariants: { size: "medium", iconOnly: false },
  },
);

export interface ToggleButtonProps {
  /** Whether the button is pressed. */
  pressed: boolean;
  /** Called with the new state when the person presses or releases the button. */
  onPressedChange: (pressed: boolean) => void;
  /** The label. Leave it out for a glyph alone, and give `aria-label`. */
  children?: ReactNode | undefined;
  /** A glyph before the label. */
  icon?: ReactNode | undefined;
  size?: "small" | "medium" | "large" | undefined;
  disabled?: boolean | undefined;
  /** The accessible name, for a button with no text of its own. */
  "aria-label"?: string | undefined;
  className?: string | undefined;
}

/** A two-state button (bold, favourite, mute): `aria-pressed` follows `pressed`. For one choice among several, see ToggleGroup. */
export const ToggleButton = ({
  pressed,
  onPressedChange,
  children,
  icon,
  size = "medium",
  disabled = false,
  "aria-label": ariaLabel,
  className,
}: ToggleButtonProps) => (
  <Toggle
    pressed={pressed}
    onPressedChange={(next) => {
      onPressedChange(next);
    }}
    disabled={disabled}
    {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
    className={cn(toggleVariants({ size, iconOnly: children === undefined && icon !== undefined }), className)}
  >
    {icon}
    {children}
  </Toggle>
);
