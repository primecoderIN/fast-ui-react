"use client";

import type { ReactNode } from "react";
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { cn } from "../../utils/cn";

export interface ToolbarProps {
  children: ReactNode;
  /** Accessible name of the toolbar, e.g. "Text formatting". */
  "aria-label": string;
  /** A row (default) or a column. */
  orientation?: "horizontal" | "vertical" | undefined;
  className?: string | undefined;
}

/**
 * A row of controls that is one stop in the Tab order: Tab enters it, the arrow keys move between the buttons, and
 * Tab leaves it. For formatting, view and editing controls (a text editor's bold, italic, link), where Tab through
 * twenty buttons would be a burden.
 */
export const Toolbar = ({ children, "aria-label": ariaLabel, orientation = "horizontal", className }: ToolbarProps) => (
  <BaseToolbar.Root
    aria-label={ariaLabel}
    orientation={orientation}
    className={cn(
      "inline-flex items-center gap-0.5 rounded-md border border-line bg-surface p-0.75",
      orientation === "vertical" && "flex-col",
      className,
    )}
  >
    {children}
  </BaseToolbar.Root>
);

export interface ToolbarButtonProps {
  /** The label. Leave it out for a glyph alone, and give `aria-label`. */
  children?: ReactNode | undefined;
  /** A glyph before the label. */
  icon?: ReactNode | undefined;
  onClick?: (() => void) | undefined;
  /** For a button that stays on (bold): whether it is on. It sets `aria-pressed`. Leave it out for an action. */
  pressed?: boolean | undefined;
  disabled?: boolean | undefined;
  /** The accessible name, for a button with no text of its own. */
  "aria-label"?: string | undefined;
}

/** A button in a Toolbar. */
export const ToolbarButton = ({
  children,
  icon,
  onClick,
  pressed,
  disabled,
  "aria-label": ariaLabel,
}: ToolbarButtonProps) => (
  <BaseToolbar.Button
    {...(disabled === undefined ? {} : { disabled })}
    {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
    {...(pressed === undefined ? {} : { "aria-pressed": pressed })}
    {...(onClick
      ? {
          onClick: () => {
            onClick();
          },
        }
      : {})}
    className={cn(
      "inline-flex h-8 min-w-8 cursor-pointer items-center justify-center gap-1.5 rounded-sm border-0 bg-transparent px-2 text-caption font-medium text-fg-secondary outline-none [&_svg]:size-4",
      "transition-colors duration-150 ease-standard hover:bg-subtle hover:text-fg",
      "aria-pressed:bg-primary-light aria-pressed:text-primary-text",
      "focus-visible:ring-2 focus-visible:ring-focus data-disabled:cursor-not-allowed data-disabled:text-fg-disabled data-disabled:hover:bg-transparent",
    )}
  >
    {icon}
    {children}
  </BaseToolbar.Button>
);

/** A thin rule between groups of buttons in a Toolbar. */
export const ToolbarSeparator = () => (
  <BaseToolbar.Separator className="mx-0.5 h-5 w-px self-center bg-line data-[orientation=horizontal]:my-0.5 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-5" />
);
