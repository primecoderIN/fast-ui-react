"use client";

import type { ComponentPropsWithoutRef, KeyboardEvent } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";

/**
 * standard  white surface, light border: the default
 * info      the pale brand tint, for a notice that belongs to the page
 * action    the brand fill, for the one card that invites a click
 */
export type CardVariant = "standard" | "info" | "action";

/**
 * medium  20px, the default
 * large   24px, for a card that holds a whole form or section
 * none    for content that runs edge to edge, such as a table; it brings its own padding
 */
export type CardPadding = "none" | "medium" | "large";

/** The foundation's cards rest on a border; elevation appears on hover. */
const cardVariants = cva(
  "flex flex-col gap-3 rounded-lg border transition-shadow duration-150 ease-standard",
  {
    variants: {
      variant: {
        standard: "border-line bg-surface text-fg",
        info: "border-primary-light bg-primary-pale text-primary-text",
        action: "border-transparent bg-primary text-on-primary hover:shadow-action",
      },
      padding: {
        medium: "p-5",
        large: "p-6",
        // Edge-to-edge content wants neither padding nor the gap between children.
        none: "gap-0 overflow-hidden p-0",
      },
      interactive: { true: "cursor-pointer", false: "" },
    },
    compoundVariants: [
      { variant: ["standard", "info"], interactive: true, className: "hover:shadow-md" },
    ],
    defaultVariants: { variant: "standard", padding: "medium", interactive: false },
  },
);

export interface CardProps extends ComponentPropsWithoutRef<"div"> {
  variant?: CardVariant | undefined;
  padding?: CardPadding | undefined;
}

/**
 * A surface that groups related content. Pass `onClick` to make the whole card
 * a button: it becomes focusable, Enter and Space click it, and it lifts on
 * hover. A button's content is read as one name, so a clickable card holds
 * plain text: a heading inside it is not announced as a heading, and a control
 * inside it is a control within a button. For a card with headings or its own
 * controls, put a button or link inside the card instead.
 */
export const Card = ({
  variant = "standard",
  padding = "medium",
  className,
  onClick,
  onKeyDown,
  ...rest
}: CardProps) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (!onClick || event.defaultPrevented || event.target !== event.currentTarget) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    event.currentTarget.click();
  };

  return (
    <div
      {...rest}
      {...(onClick ? { onClick, onKeyDown: handleKeyDown, role: "button", tabIndex: 0 } : { onKeyDown })}
      className={cn(cardVariants({ variant, padding, interactive: Boolean(onClick) }), className)}
    />
  );
};
