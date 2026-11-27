"use client";

import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { cn } from "../../utils/cn";

export interface SeparatorProps {
  /** A horizontal rule (default) or a vertical one, which fills the height of a row. */
  orientation?: "horizontal" | "vertical" | undefined;
  /** "strong" is darker, for a rule that must be seen on a tinted surface. */
  tone?: "default" | "strong" | undefined;
  className?: string | undefined;
}

/** A thin rule between groups. It is `role="separator"`, so a screen reader announces the break. */
export const Separator = ({ orientation = "horizontal", tone = "default", className }: SeparatorProps) => (
  <BaseSeparator
    orientation={orientation}
    className={cn(
      "shrink-0 border-0",
      tone === "strong" ? "bg-line-strong" : "bg-line",
      orientation === "vertical" ? "w-px self-stretch" : "h-px w-full",
      className,
    )}
  />
);
