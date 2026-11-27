"use client";

import type { ReactNode } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";

/**
 * A small pill that labels rather than reports a status: the account a group
 * belongs to (neutral), a count such as "9 modules" (brand). Figma's
 * `.account-pill`, `.count-badge` and the module rows' permission count.
 */
const tagVariants = cva("inline-flex shrink-0 items-center gap-1 rounded-pill whitespace-nowrap", {
  variants: {
    tone: {
      neutral: "bg-subtle text-fg-secondary",
      brand: "bg-primary-light text-primary-text",
    },
    size: {
      // The line height follows the size token, or cn() would drop it.
      small: "px-2 py-1.25 text-tiny leading-[1.25]",
      medium: "px-2.25 py-1.25 text-caption leading-[1.25] font-normal",
      large: "px-2.5 py-1.5 text-caption leading-[1.25] font-normal",
    },
    strong: { true: "font-semibold", false: "" },
  },
  defaultVariants: { tone: "neutral", size: "medium", strong: false },
});

export interface TagProps {
  children: ReactNode;
  tone?: "neutral" | "brand" | undefined;
  size?: "small" | "medium" | "large" | undefined;
  /** Semibold, for a count that heads a section. */
  strong?: boolean | undefined;
  className?: string | undefined;
}

/** A pill that labels: a category (neutral) or a count (brand). A status takes StatusBadge instead. */
export const Tag = ({ children, tone = "neutral", size = "medium", strong = false, className }: TagProps) => (
  <span className={cn(tagVariants({ tone, size, strong }), className)}>{children}</span>
);
