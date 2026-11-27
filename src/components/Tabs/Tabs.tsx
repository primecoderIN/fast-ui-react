"use client";

import type { ReactElement, ReactNode } from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";

export interface TabItem {
  value: string;
  label: string;
  /** Shown before the label. */
  icon?: ReactElement | undefined;
  disabled?: boolean | undefined;
}

/**
 * Figma's tab: `px-3 py-2.5` 12px semibold with a 2px underline of its own, teal
 * when selected, over the row's 1px rule. Small and large only change the padding.
 */
const tabVariants = cva(
  [
    "inline-flex cursor-pointer items-center gap-1.5 border-0 border-b-2 border-transparent bg-transparent text-caption font-semibold whitespace-nowrap [&_svg]:size-3.5",
    "transition-colors duration-150 ease-standard",
    "text-fg-secondary not-data-disabled:hover:bg-surface-hover",
    "data-active:border-primary data-active:text-primary-text",
    "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus",
  ],
  {
    variants: {
      size: {
        small: "px-2 py-1.5",
        medium: "px-3 py-2.5",
        large: "px-4 py-3",
      },
    },
    defaultVariants: { size: "medium" },
  },
);

interface TabsProps {
  items: readonly TabItem[];
  value: string;
  onValueChange: (value: string) => void;
  /** Accessible name of the tab list. */
  "aria-label": string;
  size?: "small" | "medium" | "large" | undefined;
  /** Classes for the tab row, e.g. a margin. */
  className?: string | undefined;
  /**
   * The selected tab's content, which the caller picks from `value`. It is the tab panel: the selected tab
   * controls it and names it, so a screen reader tells which tab the content belongs to.
   */
  children: ReactNode;
  /** Classes for the panel. */
  panelClassName?: string | undefined;
}

/** A row of tabs with an underline on the selected one, above the selected tab's panel. */
export const Tabs = ({
  items,
  value,
  onValueChange: onChange,
  "aria-label": ariaLabel,
  size = "medium",
  className,
  children,
  panelClassName,
}: TabsProps) => (
  <BaseTabs.Root
    value={value}
    onValueChange={(next) => {
      onChange(String(next));
    }}
  >
    <BaseTabs.List aria-label={ariaLabel} className={cn("flex gap-1 border-b border-line", className)}>
      {items.map((item) => (
        <BaseTabs.Tab
          key={item.value}
          value={item.value}
          disabled={item.disabled}
          className={tabVariants({ size })}
        >
          {item.icon}
          {item.label}
        </BaseTabs.Tab>
      ))}
    </BaseTabs.List>
    {/* The panel takes focus from the tab row with Tab, so it shows a focus ring of its own. */}
    <BaseTabs.Panel
      value={value}
      className={cn("outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset", panelClassName)}
    >
      {children}
    </BaseTabs.Panel>
  </BaseTabs.Root>
);
