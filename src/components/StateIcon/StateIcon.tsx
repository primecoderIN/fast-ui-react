"use client";

import type { ReactNode } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";
import type { ToneName } from "../../types/tone";

/**
 * Figma's state blobs: a 64px disc (40px when small) in the tone's tint with
 * the tone's solid colour on it. Three tones differ from that on purpose:
 * info sits on a light blue disc, neutral (empty, no results) is a pale grey
 * mark on the subtle background, and the pending solid (yellow) is too pale on
 * its tint, so it takes the tone's text colour.
 */
const stateIconVariants = cva("inline-flex shrink-0 items-center justify-center rounded-full", {
  variants: {
    size: {
      small: "size-10 text-[20px]",
      medium: "size-16 text-[32px]",
    },
    tone: {
      success: "bg-success-tint text-success-solid",
      warning: "bg-warning-tint text-warning-solid",
      error: "bg-error-tint text-error-solid",
      info: "bg-info-soft text-info-solid",
      neutral: "bg-subtle text-fg-disabled",
      pending: "bg-pending-tint text-pending-text",
      reserved: "bg-reserved-tint text-reserved-solid",
    },
  },
  defaultVariants: { size: "medium", tone: "neutral" },
});

export interface StateIconProps {
  /** An icon sized by font-size, e.g. a lucide icon. Decorative: hidden from assistive technology. */
  icon: ReactNode;
  tone?: ToneName | undefined;
  size?: "small" | "medium" | undefined;
  className?: string | undefined;
}

/** An icon on a round tinted disc: the mark of an empty, success, error or confirmation state. */
export const StateIcon = ({ icon, tone = "neutral", size = "medium", className }: StateIconProps) => (
  <span aria-hidden="true" className={cn(stateIconVariants({ size, tone }), className)}>
    {icon}
  </span>
);
