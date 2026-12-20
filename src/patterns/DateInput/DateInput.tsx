"use client";

import { useRef, useState, type ClipboardEvent, type FocusEvent, type KeyboardEvent, type Ref } from "react";
import { Popover } from "@base-ui/react/popover";
import { CalendarDays, X } from "lucide-react";
import type { Locale } from "date-fns";
import { enUS } from "date-fns/locale/en-US";
import { Button } from "../../components/Button/Button";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import { Calendar, type CalendarLabels } from "../Calendar/Calendar";
import { ENGLISH_PICKER_LABELS } from "../DateTimePicker/picker-labels";
import { currentParts, isDayAllowed, readBounds } from "../DateTimePicker/picker-values";
import { fieldControl } from "../FormField/field-styles";
import type { FieldSize } from "../FormField/field-types";
import {
  DATE_ORDER_SEGMENTS,
  DATE_ORDER_SEPARATOR,
  daysInMonth,
  formatDateSegmentText,
  formatDateValue,
  parseDateValue,
  parsePastedDate,
  stepDateSegment,
  typeDateDigit,
  type DateOrder,
  type DateSegmentKey,
  type DateSegments,
} from "./date-segments";

/** Texts announced and shown by `DateInput` and its calendar popover. */
export interface DateInputLabels {
  /** Accessible name of the day segment, e.g. "Day". */
  day: string;
  /** Accessible name of the month segment, e.g. "Month". */
  month: string;
  /** Accessible name of the year segment, e.g. "Year". */
  year: string;
  /** Placeholder shown for an empty day segment, e.g. "dd". */
  dayPlaceholder: string;
  /** Placeholder shown for an empty month segment, e.g. "mm". */
  monthPlaceholder: string;
  /** Placeholder shown for an empty year segment, e.g. "yyyy". */
  yearPlaceholder: string;
  /** Screen-reader text for an empty segment, e.g. "Empty". */
  empty: string;
  /** Accessible name of the button that opens the calendar popup. */
  openCalendar: string;
  /** Accessible name of the calendar popover dialog. */
  chooseDate: string;
  /** Accessible name of the clear button when `clearable` is true. */
  clear: string;
  /** Optional calendar navigation labels; falls back to English picker labels. */
  calendar?: CalendarLabels | undefined;
}

export const ENGLISH_DATE_INPUT_LABELS: DateInputLabels = {
  day: "Day",
  month: "Month",
  year: "Year",
  dayPlaceholder: "dd",
  monthPlaceholder: "mm",
  yearPlaceholder: "yyyy",
  empty: "Empty",
  openCalendar: "Open calendar",
  chooseDate: "Choose date",
  clear: "Clear date",
  calendar: ENGLISH_PICKER_LABELS,
};

export interface DateInputProps {
  /** Selected date as `"yyyy-MM-dd"` (same text as `DateTimePicker` and `Calendar`), or `""` for none. */
  value: string;
  /** Called with `"yyyy-MM-dd"` when all three segments form a valid allowed date, or `""` when cleared/incomplete. */
  onValueChange: (value: string) => void;
  /** Display order of the typed segments: `"dmy"` (default, dd/mm/yyyy), `"mdy"` or `"ymd"`. */
  order?: DateOrder | undefined;
  /** Earliest allowed date (`"yyyy-MM-dd"`). */
  min?: string | undefined;
  /** Latest allowed date (`"yyyy-MM-dd"`). */
  max?: string | undefined;
  /** Show a calendar button that opens an inline `Calendar` popup. Defaults to `true`. */
  showCalendar?: boolean | undefined;
  /** Show a clear button when any segment has a value. Defaults to `false`. */
  clearable?: boolean | undefined;
  /** Localized segment names, placeholders and button labels. Defaults to English. */
  labels?: DateInputLabels | undefined;
  /** date-fns locale passed to the calendar popup. Defaults to English (`enUS`). */
  locale?: Locale | undefined;
  /** Disables typing and the calendar button. */
  disabled?: boolean | undefined;
  /** Draws the invalid border and marks segments `aria-invalid`. */
  invalid?: boolean | undefined;
  /** Marks segments `aria-required`. */
  required?: boolean | undefined;
  /** Height density matching `TextField`. Defaults to `"medium"`. */
  size?: FieldSize | undefined;
  /** DOM id of the outer segment group. */
  id?: string | undefined;
  /** Accessible name of the date group when no visible label is associated. */
  "aria-label"?: string | undefined;
  /** Id of an external label naming the date group (used by `FormDateInputField`). */
  "aria-labelledby"?: string | undefined;
  /** Ids of description or error elements describing the date group. */
  "aria-describedby"?: string | undefined;
  /** Ref attached to the first editable segment for focus-on-error support. */
  inputRef?: Ref<HTMLSpanElement> | undefined;
  /** Called when focus leaves the date input (including closing the calendar popover). */
  onBlur?: (() => void) | undefined;
  /** Extra classes for the outer input box. */
  className?: string | undefined;
}

const assignRef = (ref: Ref<HTMLSpanElement> | undefined, node: HTMLSpanElement | null) => {
  if (!ref) return;
  if (typeof ref === "function") {
    ref(node);
  } else {
    (ref as { current: HTMLSpanElement | null }).current = node;
  }
};

const SEGMENT_CLS = cn(
  "inline-flex cursor-text items-center justify-center rounded-check px-1 py-0.5 text-center font-medium tabular-nums outline-none select-none",
  "focus:bg-primary focus:text-on-primary",
  "data-empty:font-normal data-empty:text-fg-secondary data-empty:focus:text-on-primary",
  "aria-disabled:cursor-not-allowed aria-disabled:text-fg-disabled",
);

/**
 * A keyboard-editable date field split into day, month and year spinbutton segments, paired with an optional calendar
 * popup. Holds its value as plain `"yyyy-MM-dd"` text, matching `DateTimePicker` and `Calendar`. Type digits directly
 * (auto-advancing between parts), step with ArrowUp/ArrowDown, move with ArrowLeft/ArrowRight, or paste an ISO/slash
 * date. Bound to react-hook-form, it is FormDateInputField.
 */
export const DateInput = ({
  value,
  onValueChange,
  order = "dmy",
  min,
  max,
  showCalendar = true,
  clearable = false,
  labels = ENGLISH_DATE_INPUT_LABELS,
  locale = enUS,
  disabled = false,
  invalid = false,
  required = false,
  size = "medium",
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  inputRef,
  onBlur,
  className,
}: DateInputProps) => {
  const [draft, setDraft] = useState<DateSegments>(() => parseDateValue(value));
  const [lastValue, setLastValue] = useState(value);
  const [open, setOpen] = useState(false);

  if (value !== lastValue) {
    setLastValue(value);
    setDraft(parseDateValue(value));
  }

  const containerRef = useRef<HTMLDivElement>(null);
  const segmentRefs = useRef<Record<DateSegmentKey, HTMLSpanElement | null>>({
    day: null,
    month: null,
    year: null,
  });
  const bufferRef = useRef<{ segment: DateSegmentKey | null; text: string }>({ segment: null, text: "" });

  const bounds = readBounds(min, max, "date");
  const segments = DATE_ORDER_SEGMENTS[order];
  const separator = DATE_ORDER_SEPARATOR[order];
  const isOpen = open && !disabled;
  const hasAnyPart = draft.day !== null || draft.month !== null || draft.year !== null;

  const commitDraft = (next: DateSegments) => {
    setDraft(next);
    const formatted = formatDateValue(next);
    if (formatted !== "" && !isDayAllowed(formatted, bounds)) {
      return;
    }
    if (formatted !== lastValue) {
      setLastValue(formatted);
      onValueChange(formatted);
    }
  };

  const focusSegment = (index: number) => {
    const key = segments[index];
    if (!key) return;
    bufferRef.current = { segment: key, text: "" };
    segmentRefs.current[key]?.focus();
  };

  const handleSegmentKeyDown = (segment: DateSegmentKey, index: number, event: KeyboardEvent<HTMLSpanElement>) => {
    if (disabled) return;

    if (event.key === "ArrowRight" || event.key === "/" || event.key === "-" || event.key === ".") {
      if (index < segments.length - 1) {
        event.preventDefault();
        focusSegment(index + 1);
      }
      return;
    }

    if (event.key === "ArrowLeft") {
      if (index > 0) {
        event.preventDefault();
        focusSegment(index - 1);
      }
      return;
    }

    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      bufferRef.current = { segment, text: "" };
      const todayStr = currentParts().day ?? "2026-01-01";
      const fallback = {
        year: Number(todayStr.slice(0, 4)),
        month: Number(todayStr.slice(5, 7)),
        day: Number(todayStr.slice(8, 10)),
      };
      const next = stepDateSegment(draft, segment, event.key === "ArrowUp" ? 1 : -1, fallback);
      commitDraft(next);
      return;
    }

    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      bufferRef.current = { segment, text: "" };
      const isEnd = event.key === "End";
      const next: DateSegments =
        segment === "day"
          ? { ...draft, day: isEnd ? daysInMonth(draft.year, draft.month) : 1 }
          : segment === "month"
            ? { ...draft, month: isEnd ? 12 : 1 }
            : { ...draft, year: isEnd ? 9999 : 1900 };
      commitDraft(next);
      return;
    }

    if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      bufferRef.current = { segment, text: "" };
      const next: DateSegments = { ...draft, [segment]: null };
      commitDraft(next);
      if (event.key === "Backspace" && draft[segment] === null && index > 0) {
        focusSegment(index - 1);
      }
      return;
    }

    if (event.key.length === 1 && event.key >= "0" && event.key <= "9" && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      const activeBuffer = bufferRef.current.segment === segment ? bufferRef.current.text : "";
      const result = typeDateDigit(draft, segment, Number(event.key), activeBuffer);
      bufferRef.current = { segment, text: result.nextBuffer };
      commitDraft(result.parts);
      if (result.advance && index < segments.length - 1) {
        focusSegment(index + 1);
      }
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLSpanElement>) => {
    if (disabled) return;
    const text = event.clipboardData.getData("text");
    const parsed = parsePastedDate(text, order);
    if (!parsed) return;
    event.preventDefault();
    if (!isDayAllowed(parsed, bounds)) return;
    const next = parseDateValue(parsed);
    setDraft(next);
    setLastValue(parsed);
    onValueChange(parsed);
  };

  const handleSegmentBlur = (event: FocusEvent<HTMLSpanElement>) => {
    const nextFocus = event.relatedTarget as Node | null;
    if (containerRef.current?.contains(nextFocus) || isOpen) return;
    bufferRef.current = { segment: null, text: "" };
    onBlur?.();
  };

  const placeholders = {
    day: labels.dayPlaceholder,
    month: labels.monthPlaceholder,
    year: labels.yearPlaceholder,
  };

  const segmentLabel = (segment: DateSegmentKey): string =>
    segment === "day" ? labels.day : segment === "month" ? labels.month : labels.year;

  const segmentBounds = (segment: DateSegmentKey): { min: number; max: number } =>
    segment === "day"
      ? { min: 1, max: daysInMonth(draft.year, draft.month) }
      : segment === "month"
        ? { min: 1, max: 12 }
        : { min: 1, max: 9999 };

  return (
    <div
      ref={containerRef}
      id={id}
      role="group"
      {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
      {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
      {...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {})}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      className={cn(fieldControl({ size }), "justify-between gap-1", className)}
    >
      <bdi dir="ltr" className="inline-flex min-w-0 flex-1 items-center gap-0.5 text-fg">
        {segments.map((segment, index) => {
          const val = draft[segment];
          const range = segmentBounds(segment);
          const text = formatDateSegmentText(draft, segment, placeholders);

          return (
            <span key={segment} className="inline-flex items-center">
              <span
                ref={(node) => {
                  segmentRefs.current[segment] = node;
                  if (index === 0) assignRef(inputRef, node);
                }}
                role="spinbutton"
                tabIndex={disabled ? -1 : 0}
                aria-label={segmentLabel(segment)}
                aria-valuemin={range.min}
                aria-valuemax={range.max}
                aria-valuenow={val ?? undefined}
                aria-valuetext={val === null ? labels.empty : text}
                aria-disabled={disabled || undefined}
                aria-invalid={invalid || undefined}
                aria-required={required || undefined}
                data-segment={segment}
                data-empty={val === null ? "" : undefined}
                className={cn(SEGMENT_CLS, segment === "year" ? "min-w-11" : "min-w-6.5")}
                onFocus={() => {
                  bufferRef.current = { segment, text: "" };
                }}
                onBlur={handleSegmentBlur}
                onPaste={handlePaste}
                onKeyDown={(event) => {
                  handleSegmentKeyDown(segment, index, event);
                }}
              >
                {text}
              </span>
              {index < segments.length - 1 ? (
                <span aria-hidden="true" className="px-0.5 text-fg-tertiary select-none">
                  {separator}
                </span>
              ) : null}
            </span>
          );
        })}
      </bdi>

      <span className="inline-flex shrink-0 items-center gap-0.5">
        {clearable && hasAnyPart && !disabled ? (
          <Button
            variant="icon"
            size="small"
            aria-label={labels.clear}
            icon={<X />}
            onClick={() => {
              const empty: DateSegments = { day: null, month: null, year: null };
              setDraft(empty);
              setLastValue("");
              onValueChange("");
              focusSegment(0);
            }}
          />
        ) : null}

        {showCalendar ? (
          <Popover.Root
            open={isOpen}
            onOpenChange={(next) => {
              setOpen(next);
              if (!next) onBlur?.();
            }}
          >
            <Popover.Trigger
              render={
                <Button
                  variant="icon"
                  size="small"
                  disabled={disabled}
                  aria-label={labels.openCalendar}
                  icon={<CalendarDays />}
                  className="-me-1"
                />
              }
            />
            <Popover.Portal>
              <Popover.Positioner className={popup.positioner} align="end" sideOffset={6} collisionPadding={8}>
                <Popover.Popup aria-label={labels.chooseDate} className={cn(popup.popup, "p-1")}>
                  <Calendar
                    mode="single"
                    value={value}
                    min={min}
                    max={max}
                    locale={locale}
                    labels={labels.calendar ?? ENGLISH_PICKER_LABELS}
                    onValueChange={(day) => {
                      setDraft(parseDateValue(day));
                      setLastValue(day);
                      onValueChange(day);
                      setOpen(false);
                    }}
                  />
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
        ) : null}
      </span>
    </div>
  );
};
