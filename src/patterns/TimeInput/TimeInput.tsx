"use client";

import { useRef, useState, type ClipboardEvent, type FocusEvent, type KeyboardEvent, type Ref } from "react";
import { Popover } from "@base-ui/react/popover";
import { Clock, X } from "lucide-react";
import { Button } from "../../components/Button/Button";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import { ENGLISH_PICKER_LABELS, type DateTimePickerLabels } from "../DateTimePicker/picker-labels";
import { clampPickerParts, readBounds, readPickerValue, roundTime, timeOrNow } from "../DateTimePicker/picker-values";
import { TimeSliders } from "../DateTimePicker/TimeSliders";
import { fieldControl } from "../FormField/field-styles";
import type { FieldSize } from "../FormField/field-types";
import {
  formatTimeSegmentText,
  formatTimeValue,
  parsePastedTime,
  parseTimeValue,
  stepTimeSegment,
  to12Hour,
  to24Hour,
  typeTimeDigit,
  type TimeHourCycle,
  type TimeSegmentKey,
  type TimeSegments,
} from "./time-segments";

/** Texts announced and shown by `TimeInput` and its optional time-slider popover. */
export interface TimeInputLabels {
  /** Accessible name of the hour segment, e.g. "Hour". */
  hour: string;
  /** Accessible name of the minute segment, e.g. "Minute". */
  minute: string;
  /** Accessible name of the second segment, e.g. "Second". */
  second: string;
  /** Accessible name of the AM/PM segment in 12-hour mode, e.g. "Period". */
  period: string;
  /** Label shown for morning hours in 12-hour mode, e.g. "AM". */
  am: string;
  /** Label shown for afternoon/evening hours in 12-hour mode, e.g. "PM". */
  pm: string;
  /** Placeholder for an empty hour segment, e.g. "hh". */
  hourPlaceholder: string;
  /** Placeholder for an empty minute segment, e.g. "mm". */
  minutePlaceholder: string;
  /** Placeholder for an empty second segment, e.g. "ss". */
  secondPlaceholder: string;
  /** Screen-reader text for an empty segment, e.g. "Empty". */
  empty: string;
  /** Accessible name of the button that opens the time sliders popover. */
  openSliders: string;
  /** Accessible name of the sliders popover dialog. */
  chooseTime: string;
  /** Label of the Done button inside the sliders popover. */
  done: string;
  /** Accessible name of the clear button when `clearable` is true. */
  clear: string;
  /** Optional slider labels (`time`, `hour`, `minute`, `second`); defaults to English picker labels. */
  sliders?: DateTimePickerLabels | undefined;
}

export const ENGLISH_TIME_INPUT_LABELS: TimeInputLabels = {
  hour: "Hour",
  minute: "Minute",
  second: "Second",
  period: "Period",
  am: "AM",
  pm: "PM",
  hourPlaceholder: "hh",
  minutePlaceholder: "mm",
  secondPlaceholder: "ss",
  empty: "Empty",
  openSliders: "Open time picker",
  chooseTime: "Choose time",
  done: "Done",
  clear: "Clear time",
  sliders: ENGLISH_PICKER_LABELS,
};

export interface TimeInputProps {
  /** Selected time in 24-hour wall-clock text: `"HH:mm"` (or `"HH:mm:ss"` with `showSeconds`), or `""` for none. */
  value: string;
  /** Called with `"HH:mm"` (or `"HH:mm:ss"`) when complete, or `""` when cleared/incomplete. */
  onValueChange: (value: string) => void;
  /** Display in 24-hour (`24`, default) or 12-hour (`12`, with AM/PM segment) format. Stored value stays 24-hour. */
  hourCycle?: TimeHourCycle | undefined;
  /** Include a seconds segment (`"HH:mm:ss"`). Defaults to `false`. */
  showSeconds?: boolean | undefined;
  /** Earliest allowed time in 24-hour format (e.g. `"09:00"`). */
  min?: string | undefined;
  /** Latest allowed time in 24-hour format (e.g. `"17:30"`). */
  max?: string | undefined;
  /** Offer a clock button opening `TimeSliders` in a popover. Defaults to `true`. */
  showSliders?: boolean | undefined;
  /** Show a clear button when any segment has a value. Defaults to `false`. */
  clearable?: boolean | undefined;
  /** Localized labels and placeholders. Defaults to English. */
  labels?: TimeInputLabels | undefined;
  /** Disables typing and the sliders button. */
  disabled?: boolean | undefined;
  /** Draws the invalid border and marks segments `aria-invalid`. */
  invalid?: boolean | undefined;
  /** Marks segments `aria-required`. */
  required?: boolean | undefined;
  /** Height density matching `TextField`. Defaults to `"medium"`. */
  size?: FieldSize | undefined;
  /** DOM id of the outer segment group. */
  id?: string | undefined;
  /** Accessible name of the time group when no visible label is associated. */
  "aria-label"?: string | undefined;
  /** Id of an external label naming the time group (used by `FormTimeInputField`). */
  "aria-labelledby"?: string | undefined;
  /** Ids of description or error elements describing the time group. */
  "aria-describedby"?: string | undefined;
  /** Ref attached to the first editable segment for focus-on-error support. */
  inputRef?: Ref<HTMLSpanElement> | undefined;
  /** Called when focus leaves the time input (including closing the sliders popover). */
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
 * A keyboard-editable time input in 24-hour or 12-hour (AM/PM) format with optional seconds and an optional slider
 * popover. Always stores its value as 24-hour wall-clock text (`"HH:mm"` or `"HH:mm:ss"`), matching `DateTimePicker`.
 * Bound to react-hook-form, it is FormTimeInputField.
 */
export const TimeInput = ({
  value,
  onValueChange,
  hourCycle = 24,
  showSeconds = false,
  min,
  max,
  showSliders = true,
  clearable = false,
  labels = ENGLISH_TIME_INPUT_LABELS,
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
}: TimeInputProps) => {
  const [draft, setDraft] = useState<TimeSegments>(() => parseTimeValue(value));
  const [lastValue, setLastValue] = useState(value);
  const [open, setOpen] = useState(false);

  if (value !== lastValue) {
    setLastValue(value);
    setDraft(parseTimeValue(value));
  }

  const containerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const segmentRefs = useRef<Record<TimeSegmentKey, HTMLSpanElement | null>>({
    hour: null,
    minute: null,
    second: null,
    period: null,
  });
  const bufferRef = useRef<{ segment: TimeSegmentKey | null; text: string }>({ segment: null, text: "" });

  const bounds = readBounds(min, max, "time");
  const segments: TimeSegmentKey[] = [
    "hour",
    "minute",
    ...(showSeconds ? (["second"] as const) : []),
    ...(hourCycle === 12 ? (["period"] as const) : []),
  ];
  const isOpen = open && !disabled;
  const hasAnyPart = draft.hour !== null || draft.minute !== null || (showSeconds && draft.second !== null);

  const clampFormatted = (formatted: string): string => {
    if (formatted === "") return "";
    const parsed = readPickerValue(formatted, "time");
    if (!parsed) return "";
    const clamped = clampPickerParts(parsed, "time", bounds);
    if (!clamped.time) return "";
    return showSeconds ? clamped.time : clamped.time.slice(0, 5);
  };

  const commitDraft = (next: TimeSegments) => {
    const raw = formatTimeValue(next, showSeconds);
    const clamped = clampFormatted(raw);
    const resolvedDraft = clamped !== "" && clamped !== raw ? parseTimeValue(clamped) : next;
    setDraft(resolvedDraft);
    if (clamped !== lastValue) {
      setLastValue(clamped);
      onValueChange(clamped);
    }
  };

  const focusSegment = (index: number) => {
    const key = segments[index];
    if (!key) return;
    bufferRef.current = { segment: key, text: "" };
    segmentRefs.current[key]?.focus();
  };

  const handleSegmentKeyDown = (segment: TimeSegmentKey, index: number, event: KeyboardEvent<HTMLSpanElement>) => {
    if (disabled) return;

    if (event.key === "ArrowRight" || event.key === ":") {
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
      commitDraft(stepTimeSegment(draft, segment, event.key === "ArrowUp" ? 1 : -1, hourCycle));
      return;
    }

    if (segment === "period") {
      const lower = event.key.toLowerCase();
      if (lower === "a" || lower === "p") {
        event.preventDefault();
        const nextPeriod = lower === "a" ? "am" : "pm";
        const nextHour = draft.hour === null ? null : to24Hour(to12Hour(draft.hour).hour12, nextPeriod);
        commitDraft({ ...draft, period: nextPeriod, hour: nextHour });
      } else if (event.key === " ") {
        event.preventDefault();
        commitDraft(stepTimeSegment(draft, "period", 1, hourCycle));
      }
      return;
    }

    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      bufferRef.current = { segment, text: "" };
      const isEnd = event.key === "End";
      const next: TimeSegments =
        segment === "hour"
          ? hourCycle === 12
            ? { ...draft, hour: to24Hour(isEnd ? 12 : 1, draft.period) }
            : { ...draft, hour: isEnd ? 23 : 0, period: isEnd ? "pm" : "am" }
          : { ...draft, [segment]: isEnd ? 59 : 0 };
      commitDraft(next);
      return;
    }

    if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      bufferRef.current = { segment, text: "" };
      const next: TimeSegments = { ...draft, [segment]: null };
      commitDraft(next);
      if (event.key === "Backspace" && draft[segment] === null && index > 0) {
        focusSegment(index - 1);
      }
      return;
    }

    if (event.key.length === 1 && event.key >= "0" && event.key <= "9" && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      const activeBuffer = bufferRef.current.segment === segment ? bufferRef.current.text : "";
      const result = typeTimeDigit(draft, segment, Number(event.key), activeBuffer, hourCycle);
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
    const parsed = parsePastedTime(text, showSeconds);
    if (!parsed) return;
    event.preventDefault();
    const clamped = clampFormatted(parsed);
    setDraft(parseTimeValue(clamped));
    setLastValue(clamped);
    onValueChange(clamped);
  };

  const handleSegmentBlur = (event: FocusEvent<HTMLSpanElement>) => {
    const nextFocus = event.relatedTarget as Node | null;
    if (containerRef.current?.contains(nextFocus) || isOpen) return;
    bufferRef.current = { segment: null, text: "" };
    onBlur?.();
  };

  const segmentMeta = (segment: TimeSegmentKey) => {
    if (segment === "period") {
      return {
        label: labels.period,
        min: 0,
        max: 1,
        now: draft.period === "am" ? 0 : 1,
        text: draft.period === "am" ? labels.am : labels.pm,
        empty: false,
      };
    }
    const text = formatTimeSegmentText(draft, segment, hourCycle, labels);
    if (segment === "hour") {
      const hourDisplay = draft.hour === null ? undefined : hourCycle === 12 ? to12Hour(draft.hour).hour12 : draft.hour;
      return {
        label: labels.hour,
        min: hourCycle === 12 ? 1 : 0,
        max: hourCycle === 12 ? 12 : 23,
        now: hourDisplay,
        text: draft.hour === null ? labels.empty : text,
        empty: draft.hour === null,
      };
    }
    if (segment === "minute") {
      return {
        label: labels.minute,
        min: 0,
        max: 59,
        now: draft.minute ?? undefined,
        text: draft.minute === null ? labels.empty : text,
        empty: draft.minute === null,
      };
    }
    return {
      label: labels.second,
      min: 0,
      max: 59,
      now: draft.second ?? undefined,
      text: draft.second === null ? labels.empty : text,
      empty: draft.second === null,
    };
  };

  const sliderTime = roundTime(
    readPickerValue(value, "time")?.time ?? (isOpen ? timeOrNow(undefined) : "00:00:00"),
    showSeconds,
  );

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
          const meta = segmentMeta(segment);
          const display = formatTimeSegmentText(draft, segment, hourCycle, labels);
          const nextSegment = segments[index + 1];
          const showColon = nextSegment === "minute" || nextSegment === "second";

          return (
            <span key={segment} className="inline-flex items-center">
              <span
                ref={(node) => {
                  segmentRefs.current[segment] = node;
                  if (index === 0) assignRef(inputRef, node);
                }}
                role="spinbutton"
                tabIndex={disabled ? -1 : 0}
                aria-label={meta.label}
                aria-valuemin={meta.min}
                aria-valuemax={meta.max}
                aria-valuenow={meta.now}
                aria-valuetext={meta.text}
                aria-disabled={disabled || undefined}
                aria-invalid={invalid || undefined}
                aria-required={required || undefined}
                data-segment={segment}
                data-empty={meta.empty ? "" : undefined}
                className={cn(SEGMENT_CLS, segment === "period" ? "ms-1 min-w-8 uppercase" : "min-w-6.5")}
                onFocus={() => {
                  bufferRef.current = { segment, text: "" };
                }}
                onBlur={handleSegmentBlur}
                onPaste={handlePaste}
                onKeyDown={(event) => {
                  handleSegmentKeyDown(segment, index, event);
                }}
              >
                {display}
              </span>
              {showColon ? (
                <span aria-hidden="true" className="px-0.5 text-fg-tertiary select-none">
                  :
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
              const empty: TimeSegments = { hour: null, minute: null, second: null, period: "am" };
              setDraft(empty);
              setLastValue("");
              onValueChange("");
              focusSegment(0);
            }}
          />
        ) : null}

        {showSliders ? (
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
                  aria-label={labels.openSliders}
                  icon={<Clock />}
                  className="-me-1"
                />
              }
            />
            <Popover.Portal>
              <Popover.Positioner className={popup.positioner} align="end" sideOffset={6} collisionPadding={8}>
                <Popover.Popup
                  ref={popupRef}
                  aria-label={labels.chooseTime}
                  initialFocus={() => popupRef.current?.querySelector<HTMLElement>("[data-initial-focus]") ?? true}
                  className={cn(popup.popup, "w-64 p-0")}
                >
                  <TimeSliders
                    time={sliderTime}
                    withSeconds={showSeconds}
                    labels={labels.sliders ?? ENGLISH_PICKER_LABELS}
                    disabled={disabled}
                    focusFirst
                    onChange={(nextTime) => {
                      const clamped = clampFormatted(showSeconds ? nextTime : nextTime.slice(0, 5));
                      setDraft(parseTimeValue(clamped));
                      setLastValue(clamped);
                      onValueChange(clamped);
                    }}
                  />
                  <div className="flex justify-end border-t border-line px-3 py-2">
                    <Button
                      variant="primary"
                      size="small"
                      onClick={() => {
                        setOpen(false);
                        onBlur?.();
                      }}
                    >
                      {labels.done}
                    </Button>
                  </div>
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
        ) : null}
      </span>
    </div>
  );
};
