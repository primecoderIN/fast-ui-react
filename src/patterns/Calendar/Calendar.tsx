"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "date-fns";
import { enUS } from "date-fns/locale/en-US";
import { Button } from "../../components/Button/Button";
import { cn } from "../../utils/cn";
import { ENGLISH_PICKER_LABELS, type DateTimePickerLabels } from "../DateTimePicker/picker-labels";
import {
  currentParts,
  dayLabel,
  isDayAllowed,
  monthNames,
  monthOf,
  monthTitle,
  monthWeeks,
  nearestAllowedDay,
  readBounds,
  shiftDay,
  shiftDayByMonths,
  shiftMonth,
  weekdayNames,
  weekEdge,
  yearOf,
} from "../DateTimePicker/picker-values";

/** The texts the calendar shows and announces. The same keys as the date picker's labels, so one set serves both. */
export type CalendarLabels = Pick<
  DateTimePickerLabels,
  "previousMonth" | "nextMonth" | "previousYear" | "nextYear" | "chooseMonth" | "backToCalendar"
>;

/** A range of days: "yyyy-MM-dd" each. `end` is empty while only the first day has been picked. */
export interface DateRangeValue {
  start: string;
  end: string;
}

interface CalendarBaseProps {
  /** The earliest day that can be picked, "yyyy-MM-dd". Earlier days are greyed out. */
  min?: string | undefined;
  /** The latest day that can be picked, "yyyy-MM-dd". */
  max?: string | undefined;
  /** The texts, in the user's language. English if omitted. */
  labels?: CalendarLabels | undefined;
  /** date-fns' locale for the names of months and days, such as `he` from "date-fns/locale/he". English if omitted. */
  locale?: Locale | undefined;
  /** The month shown first when nothing is picked, as a day or a month: "2026-10-24" or "2026-10". Today's month if omitted. */
  defaultMonth?: string | undefined;
  /** Accessible name of the calendar's group, when it has no heading of its own. */
  "aria-label"?: string | undefined;
  className?: string | undefined;
}

export interface CalendarSingleProps extends CalendarBaseProps {
  /** One day. */
  mode?: "single" | undefined;
  /** The picked day, "yyyy-MM-dd", or an empty string for none. */
  value: string;
  /** Called with the day the person picks. */
  onValueChange: (value: string) => void;
}

export interface CalendarRangeProps extends CalendarBaseProps {
  /** A range: the first click picks the start, the second the end. */
  mode: "range";
  value: DateRangeValue;
  /** Called with the range as it grows: the start alone after the first click, then both. */
  onValueChange: (value: DateRangeValue) => void;
}

export type CalendarProps = CalendarSingleProps | CalendarRangeProps;

/** A day: a teal border and wash on hover, solid teal at the ends of the choice, a wash between them, faded when it cannot be picked. */
const DAY_BUTTON = cn(
  "flex h-8 w-full cursor-pointer items-center justify-center rounded-[3px] border border-transparent text-body-sm font-normal text-fg outline-none transition-colors",
  "hover:border-primary hover:bg-primary-light focus-visible:ring-2 focus-visible:ring-focus",
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-25 aria-disabled:hover:border-transparent aria-disabled:hover:bg-transparent",
  "data-today:font-semibold data-today:text-primary-text",
  "data-in-range:rounded-none data-in-range:bg-primary-light data-in-range:text-primary-text",
  "data-selected:bg-primary data-selected:font-normal data-selected:text-on-primary data-selected:hover:border-primary data-selected:hover:bg-primary",
);

/**
 * A month of days on show, to pick one day or a range: the date picker's calendar, inline. The arrow buttons and
 * Page Up and Page Down change the month, the month's name opens a list of months and years, and the arrow keys
 * move between days (the other way in right to left). A range is two clicks, the start and then the end; a click
 * before the start begins again.
 */
export const Calendar = (props: CalendarProps) => {
  const { min, max, labels = ENGLISH_PICKER_LABELS, locale = enUS, defaultMonth, "aria-label": ariaLabel, className } = props;
  const direction = useDirection();
  const bounds = readBounds(min, max, "date");
  const range = props.mode === "range" ? props.value : null;
  const single = props.mode === "range" ? "" : props.value;

  const [today] = useState(() => currentParts().day ?? "");
  // The month shown first: the picked day (a range's start), else `defaultMonth`, else the month it is now.
  const picked = range ? range.start : single;
  const anchor = nearestAllowedDay(picked || (defaultMonth ? `${defaultMonth.slice(0, 7)}-01` : today), bounds);
  const [viewMonth, setViewMonth] = useState(() => monthOf(anchor));
  const [focusDay, setFocusDay] = useState(anchor);
  const [view, setView] = useState<"days" | "months">("days");
  const grid = useRef<HTMLTableElement>(null);
  const shouldFocus = useRef(false);

  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    grid.current?.querySelector<HTMLElement>("[data-focus-target]")?.focus();
  });

  const pick = (day: string) => {
    setFocusDay(day);
    if (!isDayAllowed(day, bounds)) return;
    if (props.mode === "range") {
      const { start, end } = props.value;
      // The second click ends the range; a click before the start, or after a finished range, begins a new one.
      if (start === "" || end !== "" || day < start) props.onValueChange({ start: day, end: "" });
      else props.onValueChange({ start, end: day });
    } else props.onValueChange(day);
  };

  const moveFocus = (day: string) => {
    shouldFocus.current = true;
    setFocusDay(day);
    setViewMonth(monthOf(day));
  };

  const onGridKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const day = (event.target as HTMLElement).closest<HTMLElement>("[data-day]")?.dataset["day"];
    if (day === undefined) return;
    const forward = direction === "rtl" ? -1 : 1;
    const jump = event.shiftKey ? 12 : 1;
    const moves: Record<string, string> = {
      ArrowRight: shiftDay(day, forward),
      ArrowLeft: shiftDay(day, -forward),
      ArrowDown: shiftDay(day, 7),
      ArrowUp: shiftDay(day, -7),
      Home: weekEdge(day, "start"),
      End: weekEdge(day, "end"),
      PageDown: shiftDayByMonths(day, jump),
      PageUp: shiftDayByMonths(day, -jump),
    };
    const next = Object.hasOwn(moves, event.key) ? moves[event.key] : undefined;
    if (next === undefined) return;
    event.preventDefault();
    moveFocus(next);
  };

  const focusTarget = monthOf(focusDay) === viewMonth ? focusDay : `${viewMonth}-01`;
  const isChosen = (day: string) => (range ? day === range.start || (range.end !== "" && day === range.end) : day === single);
  const isBetween = (day: string) => range !== null && range.start !== "" && range.end !== "" && day > range.start && day < range.end;

  return (
    <div role="group" {...(ariaLabel ? { "aria-label": ariaLabel } : {})} className={cn("w-64 text-body-sm text-fg", className)}>
      <div className="flex h-10 items-center justify-between px-2">
        <Button
          variant="subtle"
          size="small"
          className="text-fg"
          aria-label={view === "days" ? labels.previousMonth : labels.previousYear}
          icon={<ChevronLeft className="rtl:rotate-180" />}
          onClick={() => {
            setViewMonth(shiftMonth(viewMonth, view === "days" ? -1 : -12));
          }}
        />
        <button
          type="button"
          aria-label={view === "days" ? `${monthTitle(viewMonth, locale)}. ${labels.chooseMonth}` : `${yearOf(viewMonth)}. ${labels.backToCalendar}`}
          className="cursor-pointer rounded-sm px-2 py-1 text-body-lg font-semibold text-fg outline-none hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus"
          onClick={() => {
            setView(view === "days" ? "months" : "days");
          }}
        >
          {view === "days" ? monthTitle(viewMonth, locale) : yearOf(viewMonth)}
        </button>
        <Button
          variant="subtle"
          size="small"
          className="text-fg"
          aria-label={view === "days" ? labels.nextMonth : labels.nextYear}
          icon={<ChevronRight className="rtl:rotate-180" />}
          onClick={() => {
            setViewMonth(shiftMonth(viewMonth, view === "days" ? 1 : 12));
          }}
        />
      </div>

      {view === "days" ? (
        <table
          ref={grid}
          role="grid"
          aria-label={monthTitle(viewMonth, locale)}
          className="mx-1 mb-2 w-[calc(100%-0.5rem)] border-collapse"
          onKeyDown={onGridKeyDown}
        >
          <thead>
            <tr>
              {weekdayNames(locale).map((name) => (
                <th key={name.long} scope="col" abbr={name.long} className="h-8 text-center text-body-sm font-normal text-fg">
                  {name.narrow}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {monthWeeks(viewMonth).map((week) => (
              <tr key={week[0]?.day}>
                {week.map((cell) => {
                  // A day of the month before or after is left blank: it cannot be picked here, and faded text
                  // would be too faint to read.
                  if (!cell.inMonth) return <td key={cell.day} aria-hidden="true" className="p-0" />;
                  const chosen = isChosen(cell.day);
                  const between = isBetween(cell.day);
                  const isTarget = cell.day === focusTarget;
                  return (
                    <td key={cell.day} aria-selected={chosen || between} className="p-0 text-center">
                      <button
                        type="button"
                        aria-label={dayLabel(cell.day, locale)}
                        aria-disabled={!isDayAllowed(cell.day, bounds)}
                        tabIndex={isTarget ? 0 : -1}
                        data-day={cell.day}
                        className={DAY_BUTTON}
                        {...(chosen ? { "data-selected": "" } : {})}
                        {...(between ? { "data-in-range": "" } : {})}
                        {...(cell.day === today ? { "data-today": "" } : {})}
                        {...(isTarget ? { "data-focus-target": "" } : {})}
                        onClick={() => {
                          pick(cell.day);
                        }}
                      >
                        {cell.date}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="grid grid-cols-3 gap-1 px-3 pt-1 pb-3">
          {monthNames(locale).map((name, index) => {
            const month = shiftMonth(`${yearOf(viewMonth)}-01`, index);
            return (
              <button
                key={month}
                type="button"
                aria-label={name.long}
                className={cn(DAY_BUTTON, "h-9")}
                {...(monthOf(focusDay) === month ? { "data-selected": "" } : {})}
                {...(monthOf(today) === month ? { "data-today": "" } : {})}
                onClick={() => {
                  setViewMonth(month);
                  setFocusDay(`${month}-01`);
                  setView("days");
                }}
              >
                {name.short}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
