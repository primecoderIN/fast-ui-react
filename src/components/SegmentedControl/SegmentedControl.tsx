"use client";

import { useId } from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { cn } from "../../utils/cn";

export interface SegmentedItem {
  /** What `value` and `onValueChange` hold while this choice is made. */
  value: string;
  /** The choice's text, which is also its accessible name. */
  label: string;
  /** What the choice means, read by screen readers after its label (e.g. what "Auto" follows). */
  description?: string | undefined;
}

export interface SegmentedControlProps {
  /** The choices, in order. Each `value` must be unique: it is the choice's key and what `onValueChange` reports. */
  items: readonly SegmentedItem[];
  /** The `value` of the chosen item. */
  value: string;
  /** Called with the `value` of the item chosen, by a click or by the arrow keys. */
  onValueChange: (value: string) => void;
  /** Accessible name of the group, e.g. "Filter by status". */
  "aria-label": string;
  /** Stretch to the width of the container and share it equally; a long label may wrap onto a second line. */
  fill?: boolean | undefined;
  /** Classes for the grey pill around the choices, merged last. */
  className?: string | undefined;
}

/**
 * A few mutually exclusive choices in a grey pill, the
 * chosen one raised on white in teal text. For a view filter that applies at
 * once (All, Active, Inactive); the arrow keys move and choose, like a radio
 * group, which it is.
 */
export const SegmentedControl = ({
  items,
  value,
  onValueChange: onChange,
  "aria-label": ariaLabel,
  fill = false,
  className,
}: SegmentedControlProps) => {
  const id = useId();
  // By position, not value: aria-describedby is a space-separated list, so a value with a space would break it.
  const descriptionId = (index: number) => `${id}-${String(index)}-description`;

  return (
    <RadioGroup
      value={value}
      onValueChange={(next) => {
        onChange(next);
      }}
      aria-label={ariaLabel}
      className={cn("inline-flex items-center rounded-md bg-subtle p-0.75", fill && "flex w-full", className)}
    >
      {items.map((item, index) => (
        <Radio.Root
          key={item.value}
          value={item.value}
          aria-describedby={item.description ? descriptionId(index) : undefined}
          className={cn(
            "box-border inline-flex min-h-8.5 cursor-pointer items-center rounded-sm border-0 bg-transparent px-2.75 text-caption font-medium whitespace-nowrap text-fg-secondary outline-none",
            fill && "flex-1 justify-center px-1.5 py-1 text-center leading-[1.25] whitespace-normal",
            "transition-[color,background-color,box-shadow] duration-150 ease-standard",
            "hover:text-fg data-checked:bg-surface data-checked:text-primary-text data-checked:shadow-sm",
            "focus-visible:ring-2 focus-visible:ring-focus",
          )}
        >
          {item.label}
        </Radio.Root>
      ))}
      {/* Outside the radios, so a description is read after the choice's name instead of becoming part of it. */}
      {items.map((item, index) =>
        item.description ? (
          <span key={item.value} id={descriptionId(index)} hidden>
            {item.description}
          </span>
        ) : null,
      )}
    </RadioGroup>
  );
};
