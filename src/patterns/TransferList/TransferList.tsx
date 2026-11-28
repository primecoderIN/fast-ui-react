"use client";

import { useId, useState } from "react";
import { ChevronRight, ChevronsRight } from "lucide-react";
import { cn } from "../../utils/cn";
import { Button } from "../../components/Button/Button";
import { CheckboxBox } from "../../components/Checkbox/CheckboxBox";

export interface TransferListItem {
  /** Identifies the item: `value` holds the `id`s of the items in the second list. */
  id: string;
  /** The item's name, in the user's language. */
  label: string;
  /** The item stays in the list it is in: it cannot be ticked or moved. */
  disabled?: boolean | undefined;
}

/** The texts of the transfer list. The design system has no i18n, so the caller supplies them. */
export interface TransferListLabels {
  /** The first list's heading, e.g. "Available". */
  available: string;
  /** The second list's heading, e.g. "Selected". */
  chosen: string;
  /** Accessible name of the button that moves the ticked items to the second list, e.g. "Add selected". */
  moveToChosen: string;
  /** Accessible name of the button that moves the ticked items back, e.g. "Remove selected". */
  moveToAvailable: string;
  /** Accessible name of the button that moves every item to the second list, e.g. "Add all". */
  moveAllToChosen: string;
  /** Accessible name of the button that moves every item back, e.g. "Remove all". */
  moveAllToAvailable: string;
  /** Written beside a list's heading: `(ticked, total) => `${ticked} of ${total} selected``. */
  count: (ticked: number, total: number) => string;
}

export interface TransferListProps {
  /** Every item, in either list. Each item is in the second list when its `id` is in `value`, else in the first. */
  items: readonly TransferListItem[];
  /** The `id`s of the items in the second list, in the order they were added. */
  value: readonly string[];
  /** Called with the `id`s of the items in the second list. */
  onValueChange: (value: string[]) => void;
  /** The headings, the buttons' names and the count. */
  labels: TransferListLabels;
  /** Accessible name of the whole control, e.g. "Permissions". */
  "aria-label"?: string | undefined;
  /** The id of the element that names the control, such as a field's label. */
  "aria-labelledby"?: string | undefined;
  /** The ids of the field's message and hint, read after the name. */
  "aria-describedby"?: string | undefined;
  /** Turns off every box and button. */
  disabled?: boolean | undefined;
  /** The height of each list in pixels; a longer list scrolls. Default 240. */
  listHeight?: number | undefined;
  /** Extra classes for the control. Merged last. */
  className?: string | undefined;
}

const movable = (list: readonly TransferListItem[]) => list.filter((item) => !item.disabled);

/**
 * Two lists with the items between them moved by buttons: pick from what is available into what is chosen. Tick
 * items in either list and press the arrow; the double arrows move every item that can move. For a few options,
 * a MultiSelect is quicker; this is for long lists where seeing both sides matters.
 */
export const TransferList = ({
  items,
  value,
  onValueChange,
  labels,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  disabled = false,
  listHeight = 240,
  className,
}: TransferListProps) => {
  const [ticked, setTicked] = useState<readonly string[]>([]);
  const idPrefix = useId();
  const chosenSet = new Set(value);
  const available = items.filter((item) => !chosenSet.has(item.id));
  // The chosen list keeps the order they were added in; an id with no item (removed from `items`) is left out.
  const chosen = value.flatMap((id) => items.filter((item) => item.id === id));
  const tickedIn = (list: readonly TransferListItem[]) =>
    list.filter((item) => ticked.includes(item.id) && !item.disabled);

  const toggle = (id: string, on: boolean) => {
    setTicked(on ? [...ticked, id] : ticked.filter((other) => other !== id));
  };
  const add = (moving: readonly TransferListItem[]) => {
    onValueChange([...value, ...moving.map((item) => item.id)]);
    setTicked(ticked.filter((id) => !moving.some((item) => item.id === id)));
  };
  const remove = (moving: readonly TransferListItem[]) => {
    onValueChange(value.filter((id) => !moving.some((item) => item.id === id)));
    setTicked(ticked.filter((id) => !moving.some((item) => item.id === id)));
  };

  const list = (side: "available" | "chosen", heading: string, rows: readonly TransferListItem[]) => (
    <fieldset className="m-0 flex min-w-0 flex-1 flex-col rounded-md border border-line bg-surface p-0">
      <legend className="sr-only">{heading}</legend>
      <div aria-hidden="true" className="flex items-baseline justify-between gap-2 border-b border-line px-3 py-2">
        <span className="text-body-sm font-semibold text-fg">{heading}</span>
        <span className="text-caption text-fg-secondary">{labels.count(tickedIn(rows).length, rows.length)}</span>
      </div>
      <ul className="m-0 flex list-none flex-col overflow-y-auto p-0" style={{ height: listHeight }}>
        {rows.map((item, index) => {
          // Built from the list's own id, its side and the row's place: an app's id may hold a space, which would
          // split it into two ids in `aria-labelledby`.
          const labelId = `${idPrefix}-${side}-${String(index)}`;
          return (
            <li key={item.id}>
              <label
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 px-3 py-2 text-body-sm text-fg hover:bg-subtle",
                  (item.disabled || disabled) && "cursor-not-allowed opacity-48",
                )}
              >
                <CheckboxBox
                  checked={ticked.includes(item.id)}
                  disabled={(item.disabled ?? false) || disabled}
                  // Named by its own row, not by the field the list sits in.
                  aria-labelledby={labelId}
                  onCheckedChange={(on) => {
                    toggle(item.id, on);
                  }}
                />
                <span id={labelId}>{item.label}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );

  return (
    <div
      role="group"
      {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
      {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
      {...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {})}
      className={cn("flex items-stretch gap-3", className)}
    >
      {list("available", labels.available, available)}
      <div className="flex shrink-0 flex-col justify-center gap-1.5">
        <Button
          variant="secondary"
          size="small"
          aria-label={labels.moveAllToChosen}
          disabled={disabled || movable(available).length === 0}
          icon={<ChevronsRight className="rtl:rotate-180" />}
          onClick={() => {
            add(movable(available));
          }}
        />
        <Button
          variant="secondary"
          size="small"
          aria-label={labels.moveToChosen}
          disabled={disabled || tickedIn(available).length === 0}
          icon={<ChevronRight className="rtl:rotate-180" />}
          onClick={() => {
            add(tickedIn(available));
          }}
        />
        <Button
          variant="secondary"
          size="small"
          aria-label={labels.moveToAvailable}
          disabled={disabled || tickedIn(chosen).length === 0}
          icon={<ChevronRight className="rotate-180 rtl:rotate-0" />}
          onClick={() => {
            remove(tickedIn(chosen));
          }}
        />
        <Button
          variant="secondary"
          size="small"
          aria-label={labels.moveAllToAvailable}
          disabled={disabled || movable(chosen).length === 0}
          icon={<ChevronsRight className="rotate-180 rtl:rotate-0" />}
          onClick={() => {
            remove(movable(chosen));
          }}
        />
      </div>
      {list("chosen", labels.chosen, chosen)}
    </div>
  );
};
