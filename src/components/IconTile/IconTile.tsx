"use client";

import type { ReactNode } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";
import type { ToneName } from "../../types/tone";

export type IconTileTone = ToneName | "brand" | "accent" | "sky";

/**
 * Figma's icon tiles: a 32px tile (a module row), 38px (a section heading) and
 * 42px (a dialog header), with the `md`, `tile` and `lg` radii (8, 10 and 12px by
 * default; Figma's small tile has 9px, between two tokens). Brand is the
 * light teal with the deeper teal glyph; a tone is its tint with its solid
 * colour. The icon is decorative, so it needs no text contrast; the yellow
 * tones use `accent-strong` because the accent itself disappears on its tint.
 */
const iconTileVariants = cva("inline-flex shrink-0 items-center justify-center", {
  variants: {
    size: {
      small: "size-8 rounded-md text-[16px]",
      medium: "size-9.5 rounded-tile text-[18px]",
      large: "size-10.5 rounded-lg text-[20px]",
    },
    tone: {
      brand: "bg-primary-light text-primary-active",
      accent: "bg-accent-light text-accent-strong",
      success: "bg-success-tint text-success-solid",
      warning: "bg-warning-tint text-warning-solid",
      error: "bg-error-tint text-error-solid",
      info: "bg-info-tint text-info-text",
      neutral: "bg-neutral-tint text-neutral-solid",
      pending: "bg-pending-tint text-accent-strong",
      reserved: "bg-reserved-tint text-reserved-solid",
      sky: "bg-sky-tint text-sky-text",
    },
  },
  defaultVariants: { size: "medium", tone: "brand" },
});

export interface IconTileProps {
  /** An icon sized by font-size. Decorative: hidden from assistive technology. */
  icon: ReactNode;
  tone?: IconTileTone | undefined;
  size?: "small" | "medium" | "large" | undefined;
  className?: string | undefined;
}

/** An icon on a rounded tinted square, to head a card, a section or a row. */
export const IconTile = ({ icon, tone = "brand", size = "medium", className }: IconTileProps) => (
  <span aria-hidden="true" className={cn(iconTileVariants({ size, tone }), className)}>
    {icon}
  </span>
);
