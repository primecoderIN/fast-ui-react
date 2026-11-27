"use client";

import { createElement, type KeyboardEvent, type ReactNode } from "react";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";

/** Marks a section's button, so the arrow keys can find the buttons of one accordion. */
const TRIGGER_ATTRIBUTE = "data-fast-accordion-trigger";
/** Marks an accordion, so a button is matched with its own accordion and not one it is nested in. */
const ROOT_ATTRIBUTE = "data-fast-accordion";

/**
 * Moves the focus between the section buttons with the arrow keys (Base UI's accordion leaves it to Tab): Down and
 * Up to the next and previous, Home and End to the first and last. A button that is disabled is skipped, and the
 * ends do not wrap, as in the WAI-ARIA pattern. An accordion inside a section of another moves among its own
 * buttons only, and the outer one leaves a key the inner one has handled alone.
 */
const moveFocus = (event: KeyboardEvent<HTMLElement>) => {
  if (event.defaultPrevented) return;
  const root = event.currentTarget;
  const from = event.target as HTMLElement;
  if (!from.hasAttribute(TRIGGER_ATTRIBUTE) || from.closest(`[${ROOT_ATTRIBUTE}]`) !== root) return;
  const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
  if (!keys.includes(event.key)) return;
  const triggers = [...root.querySelectorAll<HTMLElement>(`[${TRIGGER_ATTRIBUTE}]`)].filter(
    (trigger) =>
      trigger.closest(`[${ROOT_ATTRIBUTE}]`) === root &&
      !trigger.hasAttribute("disabled") &&
      trigger.getAttribute("aria-disabled") !== "true",
  );
  const at = triggers.indexOf(from);
  const next =
    event.key === "Home" ? 0 : event.key === "End" ? triggers.length - 1 : event.key === "ArrowDown" ? at + 1 : at - 1;
  const target = triggers[next];
  if (!target) return;
  event.preventDefault();
  target.focus();
};

export interface AccordionItem {
  /** Identifies the section in `value`. */
  value: string;
  /** The heading that opens and closes the section. */
  title: ReactNode;
  /** What the section shows when it is open. */
  content: ReactNode;
  disabled?: boolean | undefined;
}

export interface AccordionProps {
  items: readonly AccordionItem[];
  /** The `value`s of the open sections. Leave it out to let the accordion keep its own. */
  value?: readonly string[] | undefined;
  /** The `value`s the sections start open with, when the accordion keeps its own. */
  defaultValue?: readonly string[] | undefined;
  /** Called with the `value`s of the open sections. */
  onValueChange?: ((value: string[]) => void) | undefined;
  /** Let several sections be open at once. Otherwise opening one closes the other. */
  multiple?: boolean | undefined;
  /**
   * The level of the section headings, 2 to 6 (default 3). Pick the one below the heading the accordion sits
   * under, so the page's outline stays in order.
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
  disabled?: boolean | undefined;
  className?: string | undefined;
}

/**
 * Sections that open and close: a heading each, the content under it while it is open. One open at a time by
 * default, any number with `multiple`. Each heading is a button, so Enter and Space open it, and the up and down
 * arrow keys move between the headings. The height eases open (and does not move for a visitor who asks for less
 * motion).
 */
export const Accordion = ({
  items,
  value,
  defaultValue,
  onValueChange,
  multiple = false,
  headingLevel = 3,
  disabled = false,
  className,
}: AccordionProps) => (
  <BaseAccordion.Root
    {...(value ? { value: value as string[] } : {})}
    {...(defaultValue ? { defaultValue: defaultValue as string[] } : {})}
    onValueChange={(next) => {
      onValueChange?.(next);
    }}
    multiple={multiple}
    disabled={disabled}
    onKeyDown={moveFocus}
    {...{ [ROOT_ATTRIBUTE]: "" }}
    className={cn("w-full", className)}
  >
    {items.map((item) => (
      <BaseAccordion.Item key={item.value} value={item.value} disabled={item.disabled} className="border-b border-line">
        <BaseAccordion.Header render={(props) => createElement(`h${String(headingLevel)}`, props)} className="m-0">
          <BaseAccordion.Trigger
            {...{ [TRIGGER_ATTRIBUTE]: "" }}
            className={cn(
              "group/trigger flex w-full cursor-pointer items-center justify-between gap-3 rounded-sm border-0 bg-transparent px-0 py-3.5 text-start text-body-sm font-semibold text-fg outline-none",
              "hover:text-primary-text focus-visible:ring-2 focus-visible:ring-focus",
              "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled",
            )}
          >
            {item.title}
            <ChevronDown
              aria-hidden="true"
              className="size-4 shrink-0 text-fg-secondary transition-transform duration-200 ease-standard group-data-panel-open/trigger:rotate-180 motion-reduce:transition-none"
            />
          </BaseAccordion.Trigger>
        </BaseAccordion.Header>
        <BaseAccordion.Panel
          className={cn(
            "h-(--accordion-panel-height) overflow-hidden text-body-sm text-fg-body transition-[height] duration-200 ease-standard motion-reduce:transition-none",
            "data-ending-style:h-0 data-starting-style:h-0",
          )}
        >
          <div className="pb-4">{item.content}</div>
        </BaseAccordion.Panel>
      </BaseAccordion.Item>
    ))}
  </BaseAccordion.Root>
);
