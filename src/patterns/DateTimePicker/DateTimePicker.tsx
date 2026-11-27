"use client";

import { useId, useRef, useState, type ReactNode, type Ref } from "react";
import { Popover } from "@base-ui/react/popover";
import { CalendarDays, Clock } from "lucide-react";
import type { Locale } from "date-fns";
import { enUS } from "date-fns/locale/en-US";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import { fieldControl } from "../FormField/field-styles";
import type { FieldSize } from "../FormField/field-types";
import { DateTimePanel } from "./DateTimePanel";
import { ENGLISH_PICKER_LABELS, type DateTimePickerLabels } from "./picker-labels";
import { formatPickerValue, readBounds, type PickerKind } from "./picker-values";

export interface DateTimePickerProps {
  /**
   * The value as the matching native input holds it, with no time zone: "2026-10-24" for a
   * date, "2026-10-24T14:05" for a date and time, "14:05" for a time. Empty for none. Turning
   * it into a moment and back is the caller's.
   */
  value: string;
  /** Called with the new value as the person picks, and with "" when they clear it. */
  onValueChange: (value: string) => void;
  /** A day (default), a day and a time, or a time of day. */
  mode?: PickerKind | undefined;
  /** Show and set the seconds as well: "14:05:09". For a date and time or a time. */
  showSeconds?: boolean | undefined;
  /**
   * The earliest and latest value, written as the value is ("2026-10-24"; a date and time may
   * be a day alone, which is that day's first or last moment). Days outside are greyed out and
   * cannot be picked, and a time outside becomes the nearer limit.
   */
  min?: string | undefined;
  max?: string | undefined;
  /**
   * The time a day gets when it is picked and the value has none: "00:00" for the start of a
   * range, "23:59" for its end. The time now if omitted. Seconds are dropped unless `showSeconds`.
   */
  defaultTime?: string | undefined;
  /** Offer Clear, which empties the value. */
  clearable?: boolean | undefined;
  /** Offer Today (a date) or Now. Default true. */
  showNow?: boolean | undefined;
  /** "dayMonth" shows a date as "24 October", for a date whose year does not matter (a season's first day). */
  display?: "full" | "dayMonth" | undefined;
  /** Shown while there is no value. `labels.select` if omitted. */
  placeholder?: string | undefined;
  /** The texts of the field and its panel, in the user's language. English if omitted. */
  labels?: DateTimePickerLabels | undefined;
  /**
   * date-fns' locale for the names of months and days and the first day of the week (Monday for `de`), such as
   * `he` from "date-fns/locale/he". English, with weeks from Sunday, if omitted. Dates are always written day first
   * and times in 24 hours, whatever the locale.
   */
  locale?: Locale | undefined;
  disabled?: boolean | undefined;
  /**
   * Draws the red border. A button cannot carry aria-invalid, so the field is announced as invalid through its
   * message, which `aria-describedby` ties to it.
   */
  invalid?: boolean | undefined;
  size?: FieldSize | undefined;
  /** Replaces the calendar (or, for a time, clock) glyph at the end of the field. */
  icon?: ReactNode | undefined;
  id?: string | undefined;
  /** What names the field when there is no visible label. */
  "aria-label"?: string | undefined;
  /** The id of the element that is the field's label; the chosen value is added to the name. */
  "aria-labelledby"?: string | undefined;
  /** The ids of the field's message and hint, read after the name. */
  "aria-describedby"?: string | undefined;
  triggerRef?: Ref<HTMLButtonElement> | undefined;
  /** The picker was left: the panel closed, or focus moved off it while closed. */
  onBlur?: (() => void) | undefined;
}

/**
 * A date and time picker: a read-only field with a calendar glyph that
 * opens a panel with the month, the days, the time sliders and Today or Now, Clear and Done.
 * It is a button, so the value is picked and never typed, and it holds its value as the plain
 * text a native `<input type="date">` holds (see `value`), so a form's schema and the code
 * that turns the text into a request need nothing picker-specific. For a field with a label
 * bound to react-hook-form use FormDateTimeField.
 */
export const DateTimePicker = ({
  value,
  onValueChange: onChange,
  mode = "date",
  showSeconds = false,
  min,
  max,
  defaultTime,
  clearable = false,
  showNow = true,
  display = "full",
  placeholder,
  labels = ENGLISH_PICKER_LABELS,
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
}: DateTimePickerProps) => {
  const [open, setOpen] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  const valueId = useId();

  const isOpen = open && !disabled;
  const withSeconds = showSeconds && mode !== "date";
  const text = formatPickerValue(value, mode, {
    withSeconds,
    dayMonth: display === "dayMonth",
    locale,
  });
  const shown = text === "" ? (placeholder ?? labels.select) : text;

  const panelLabel =
    mode === "date" ? labels.chooseDate : mode === "time" ? labels.chooseTime : labels.chooseDateTime;
  // The value is the button's text, so a label alone would hide it from a screen reader: name it with both.
  const nameProps = ariaLabelledBy
    ? { "aria-labelledby": `${ariaLabelledBy} ${valueId}` }
    : { "aria-label": `${ariaLabel ?? panelLabel}: ${shown}` };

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
          {icon ?? (mode === "time" ? <Clock /> : <CalendarDays />)}
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner className={popup.positioner} align="start" sideOffset={4} collisionPadding={8}>
          <Popover.Popup
            ref={popupRef}
            aria-label={panelLabel}
            // Focus goes to the day (or, for a time, the slider) the keyboard would continue from.
            initialFocus={() => popupRef.current?.querySelector<HTMLElement>("[data-initial-focus]") ?? true}
            className={cn(popup.popup, "overflow-x-hidden p-0")}
          >
            <DateTimePanel
              value={value}
              kind={mode}
              withSeconds={withSeconds}
              bounds={readBounds(min, max, mode)}
              labels={labels}
              locale={locale}
              defaultTime={defaultTime}
              clearable={clearable}
              showNow={showNow}
              onChange={onChange}
              onDone={() => {
                setOpen(false);
                onBlur?.();
              }}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};
