"use client";

import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";
import { Button } from "../Button/Button";
import { Menu } from "../Menu/Menu";

export interface ButtonGroupProps {
  /** `Button` controls joined together along the group's axis. */
  children: ReactNode;
  /** Direction the buttons are joined: `"horizontal"` (default) or `"vertical"`. */
  orientation?: "horizontal" | "vertical" | undefined;
  /** Accessible name of the button group, e.g. "Alignment actions". */
  "aria-label"?: string | undefined;
  /** Extra classes for the group wrapper. */
  className?: string | undefined;
}

/**
 * Joins adjacent `Button` controls into a single visual strip: inner corners square off, shared hairlines collapse
 * with logical margins, and hovered or focused buttons rise above neighbours so borders and focus rings never clip.
 */
export const ButtonGroup = ({
  children,
  orientation = "horizontal",
  "aria-label": ariaLabel,
  className,
}: ButtonGroupProps) => (
  <div
    role="group"
    {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
    data-orientation={orientation}
    className={cn(
      "inline-flex",
      orientation === "horizontal"
        ? "flex-row [&>button]:rounded-none [&>button]:not-first:-ms-px [&>button]:first:rounded-s-md [&>button]:last:rounded-e-md [&>button]:hover:z-1 [&>button]:focus-visible:z-2"
        : "flex-col [&>button]:w-full [&>button]:rounded-none [&>button]:not-first:-mt-px [&>button]:first:rounded-t-md [&>button]:last:rounded-b-md [&>button]:hover:z-1 [&>button]:focus-visible:z-2",
      className,
    )}
  >
    {children}
  </div>
);

export interface SplitButtonProps {
  /** Visible text of the primary action button. */
  label: string;
  /** Called when the main action button is clicked. */
  onClick: () => void;
  /** Accessible name of the adjacent menu chevron button, e.g. "More save options". */
  menuLabel: string;
  /** `MenuItem`, `MenuSeparator`, or `MenuGroup` items opened by the chevron button. */
  children: ReactNode;
  /** Button variant shared by both halves. Defaults to `"secondary"`. */
  variant?: "primary" | "secondary" | "outline" | "destructive" | undefined;
  /** Button height shared by both halves. Defaults to `"medium"`. */
  size?: "small" | "medium" | "large" | undefined;
  /** Optional leading icon on the main action button. */
  icon?: ReactNode | undefined;
  /** Disables both the main button and the menu trigger. */
  disabled?: boolean | undefined;
  /** Shows a loading spinner on the main action button and disables menu opening while busy. */
  isLoading?: boolean | undefined;
  /** Which edge of the menu trigger the dropdown aligns with. Defaults to `"end"`. */
  align?: "start" | "center" | "end" | undefined;
  /** Extra classes for the outer button group. */
  className?: string | undefined;
}

const SPLIT_DIVIDER: Record<NonNullable<SplitButtonProps["variant"]>, string> = {
  primary: "border-s-on-primary/20",
  secondary: "",
  outline: "",
  destructive: "border-s-on-destructive/25",
};

/**
 * A split button: one main action button joined to a menu button that opens secondary options. Built from
 * `ButtonGroup`, `Button` and `Menu`.
 */
export const SplitButton = ({
  label,
  onClick,
  menuLabel,
  children,
  variant = "secondary",
  size = "medium",
  icon,
  disabled = false,
  isLoading = false,
  align = "end",
  className,
}: SplitButtonProps) => (
  <ButtonGroup className={className}>
    <Button variant={variant} size={size} icon={icon} disabled={disabled} isLoading={isLoading} onClick={onClick}>
      {label}
    </Button>
    <Menu
      align={align}
      trigger={
        <Button
          variant={variant}
          size={size}
          disabled={disabled || isLoading}
          aria-label={menuLabel}
          icon={<ChevronDown />}
          className={cn(SPLIT_DIVIDER[variant])}
        />
      }
    >
      {children}
    </Menu>
  </ButtonGroup>
);
