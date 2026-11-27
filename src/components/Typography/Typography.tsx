"use client";

import type { ComponentPropsWithoutRef } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";

/** The type scale of the design foundation: strong bold headings, readable body text. */
export type TextStyleName =
  | "display"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "bodyLarge"
  | "body"
  | "bodySmall"
  | "caption"
  | "button"
  | "label";

type TypographyElement = "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div" | "label";
export type TypographyTone = "primary" | "secondary" | "disabled" | "brand";

/**
 * Each `text-*` utility carries its size and line-height, and for the headings,
 * button, label and caption also the weight (see `styles/theme.css`). The body
 * sizes have no weight of their own, so they say `font-normal`.
 */
const typographyVariants = cva("", {
  variants: {
    variant: {
      display: "text-display",
      h1: "text-h1",
      h2: "text-h2",
      h3: "text-h3",
      h4: "text-h4",
      bodyLarge: "text-body-lg font-normal",
      body: "text-body font-normal",
      bodySmall: "text-body-sm font-normal",
      caption: "text-caption",
      button: "text-button",
      label: "text-label",
    },
    tone: {
      primary: "text-fg",
      secondary: "text-fg-secondary",
      disabled: "text-fg-disabled",
      brand: "text-primary-text",
    },
    truncate: { true: "truncate", false: "" },
  },
  defaultVariants: { variant: "body", tone: "primary", truncate: false },
});

export interface TypographyProps extends ComponentPropsWithoutRef<"span"> {
  /** A style of the type scale: display, h1 to h4, body large/regular/small, caption, button, label. */
  variant?: TextStyleName | undefined;
  /** The element to render. Pick for document structure; the look comes from `variant`. */
  as?: TypographyElement | undefined;
  tone?: TypographyTone | undefined;
  /** One line, cut off with an ellipsis. */
  truncate?: boolean | undefined;
}

/** Text in one of the type scale's styles. Use it where a heading or paragraph must match the foundation. */
export const Typography = ({
  variant = "body",
  as: Element = "span",
  tone = "primary",
  truncate = false,
  className,
  ...rest
}: TypographyProps) => (
  <Element {...rest} className={cn(typographyVariants({ variant, tone, truncate }), className)} />
);
