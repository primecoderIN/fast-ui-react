"use client";

import { useId, useRef, useState, type ReactNode, type Ref } from "react";
import { Popover } from "@base-ui/react/popover";
import { CalendarDays } from "lucide-react";
import type { Locale } from "date-fns";
import { enUS } from "date-fns/locale/en-US";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import { ENGLISH_PICKER_LABELS } from "../DateTimePicker/picker-labels";
import { formatPickerValue } from "../DateTimePicker/picker-values";
import type { FieldSize } from "../FormField/field-types";
import { fieldControl } from "../FormField/field-styles";
import { Calendar, type CalendarLabels, type DateRangeValue } from "./Calendar";

/** The texts of the field and its calendar, in the user's language. */
export interface DateRangePickerLabels extends CalendarLabels {
  /** The field's text while it has no range, e.g. "Select dates". */
  select: string;
  /** The panel's name, e.g. "Choose dates". */
  chooseRange: string;
}

/** The texts used when a picker is given none. */
export const ENGLISH_RANGE_LABELS: DateRangePickerLabels = {
  ...ENGLISH_PICKER_LABELS,
  select: "Select dates",
  chooseRange: "Choose dates",
};

export interface DateRangePickerProps {
  /** The range: "yyyy-MM-dd" each, `end` empty while only the start is picked. */
  value: DateRangeValue;
  /** Called with the range as the person picks. The panel closes once both ends are picked. */
  onValueChange: (value: DateRangeValue) => void;
  /** The earliest and latest day that can be picked, "yyyy-MM-dd". */
  min?: string | undefined;
  max?: string | undefined;
  /** Shown while there is no range. `labels.select` if omitted. */
  placeholder?: string | undefined;
  /** The texts of the field and its calendar. English if omitted. */
  labels?: DateRangePickerLabels | undefined;
  /** date-fns' locale for the names of months and days and the first day of the week. English, with weeks from Sunday, if omitted. */
  locale?: Locale | undefined;
  disabled?: boolean | undefined;
  /**
   * Draws the red border. A button cannot carry aria-invalid, so the field is announced as invalid through its
   * message, which `aria-describedby` ties to it.
   */
  invalid?: boolean | undefined;
  size?: FieldSize | undefined;
  /** Replaces the calendar glyph at the end of the field. */
  icon?: ReactNode | undefined;
  id?: string | undefined;
  /** What names the field when there is no visible label. */
  "aria-label"?: string | undefined;
  /** The id of the element that is the field's label; the chosen range is added to the name. */
  "aria-labelledby"?: string | undefined;
  /** The ids of the field's message and hint, read after the name. */
  "aria-describedby"?: string | undefined;
  triggerRef?: Ref<HTMLButtonElement> | undefined;
  /** The picker was left: the panel closed, or focus moved off it while closed. */
  onBlur?: (() => void) | undefined;
}

/**
 * A field that picks a start and an end day: a button showing the range that opens a calendar, where the first
 * click is the start and the second the end, and the panel closes. The value is two day texts. For one day, see
 * DateTimePicker; for a calendar that is always on show, see Calendar.
 */
export const DateRangePicker = ({
  value,
  onValueChange,
  min,
  max,
  placeholder,
  labels = ENGLISH_RANGE_LABELS,
  locale = enUS,
  disabled = false,
  invalid = false,
  size = "medium",
  icon,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  triggerRef,
  onBlur,
}: DateRangePickerProps) => {
  const [open, setOpen] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  const valueId = useId();
  const isOpen = open && !disabled;

  // A day that cannot be read is written as none, as the calendar treats it.
  const write = (day: string) => formatPickerValue(day, "date", { withSeconds: false, dayMonth: false, locale });
  const start = write(value.start);
  const end = write(value.end);
  const text = start === "" ? "" : `${start} – ${end === "" ? "…" : end}`;
  const shown = text === "" ? (placeholder ?? labels.select) : text;
  // The range is the button's text, so a label alone would hide it from a screen reader: name it with both.
  const nameProps = ariaLabelledBy
    ? { "aria-labelledby": `${ariaLabelledBy} ${valueId}` }
    : { "aria-label": `${ariaLabel ?? labels.chooseRange}: ${shown}` };

  return (
    <Popover.Root
      open={isOpen}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) onBlur?.();
      }}
    >
      <Popover.Trigger
        ref={triggerRef}
        {...(id ? { id } : {})}
        disabled={disabled}
        {...nameProps}
        {...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {})}
        className={cn(fieldControl({ size }), "cursor-pointer justify-between data-popup-open:border-primary-active")}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        onBlur={() => {
          if (!isOpen) onBlur?.();
        }}
      >
        <span id={valueId} className={cn("min-w-0 flex-1 truncate text-start", text === "" && "text-fg-tertiary")}>
          {text === "" ? shown : <bdi dir="ltr">{text}</bdi>}
        </span>
        <span className="flex shrink-0 text-fg-tertiary [&_svg]:size-4" aria-hidden="true">
          {icon ?? <CalendarDays />}
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner className={popup.positioner} align="start" sideOffset={4} collisionPadding={8}>
          <Popover.Popup
            ref={popupRef}
            aria-label={labels.chooseRange}
            // Focus goes to the day the keyboard would continue from.
            initialFocus={() => popupRef.current?.querySelector<HTMLElement>("[data-focus-target]") ?? true}
            className={cn(popup.popup, "overflow-x-hidden p-0")}
          >
            <Calendar
              mode="range"
              value={value}
              labels={labels}
              locale={locale}
              min={min}
              max={max}
              onValueChange={(next) => {
                onValueChange(next);
                if (next.end !== "") {
                  setOpen(false);
                  onBlur?.();
                }
              }}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};
