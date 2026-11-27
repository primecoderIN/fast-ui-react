import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Tailwind Merge has to know the design foundation's own utility names (the
 * ones `styles/theme.css` defines), or it treats `text-body-sm` (a font size)
 * and `text-fg-secondary` (a colour) as one group and drops one of them.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "display",
        "h1",
        "h2",
        "h3",
        "h4",
        "body-lg",
        "body",
        "body-sm",
        "caption",
        "tiny",
        "micro",
        "button",
        "label",
        "title",
        "dialog-title",
        "section",
        "figure",
      ],
      radius: ["pill", "check", "tile"],
      shadow: ["card", "modal", "up", "primary", "tile", "nav", "action"],
    },
  },
});

/**
 * Joins class names and resolves Tailwind conflicts, the later one winning:
 * `cn("px-4 py-2", isCompact && "px-2", className)`. Every component passes its
 * `className` last, so a caller can override a default.
 */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
