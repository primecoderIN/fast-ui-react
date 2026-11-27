"use client";

import type { ReactNode } from "react";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";

export interface CollapsibleProps {
  /** The button's content: the section's name. */
  trigger: ReactNode;
  /** What shows while the section is open. */
  children: ReactNode;
  /** Whether the section is open. Leave it out to let the section keep its own. */
  open?: boolean | undefined;
  /** Whether the section starts open, when it keeps its own state. */
  defaultOpen?: boolean | undefined;
  /** Called with the new state when the person opens or closes the section. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  disabled?: boolean | undefined;
  className?: string | undefined;
}

/**
 * One section that opens and closes under a button: "Advanced options", "Show details". The button carries
 * `aria-expanded`. For several in a stack, see Accordion.
 */
export const Collapsible = ({
  trigger,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  className,
}: CollapsibleProps) => (
  <BaseCollapsible.Root
    {...(open === undefined ? { defaultOpen } : { open })}
    onOpenChange={(next) => {
      onOpenChange?.(next);
    }}
    disabled={disabled}
    className={cn("w-full", className)}
  >
    <BaseCollapsible.Trigger
      className={cn(
        "group/trigger inline-flex cursor-pointer items-center gap-2 rounded-sm border-0 bg-transparent p-0 text-start text-body-sm font-semibold text-fg outline-none",
        "hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page",
        "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled",
      )}
    >
      <ChevronDown
        aria-hidden="true"
        className="size-4 shrink-0 text-fg-secondary transition-transform duration-200 ease-standard -rotate-90 group-data-panel-open/trigger:rotate-0 rtl:rotate-90 rtl:group-data-panel-open/trigger:rotate-0 motion-reduce:transition-none"
      />
      {trigger}
    </BaseCollapsible.Trigger>
    <BaseCollapsible.Panel
      className={cn(
        "h-(--collapsible-panel-height) overflow-hidden text-body-sm text-fg-body transition-[height] duration-200 ease-standard motion-reduce:transition-none",
        "data-ending-style:h-0 data-starting-style:h-0",
      )}
    >
      <div className="pt-2">{children}</div>
    </BaseCollapsible.Panel>
  </BaseCollapsible.Root>
);
