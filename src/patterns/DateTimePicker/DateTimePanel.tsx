"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "date-fns";
import { Button } from "../../components/Button/Button";
import { cn } from "../../utils/cn";
import type { DateTimePickerLabels } from "./picker-labels";
import {
  clampPickerParts,
  currentParts,
  dayLabel,
  isDayAllowed,
  joinPickerValue,
  monthNames,
  monthOf,
  monthTitle,
  monthWeeks,
  nearestAllowedDay,
  readPickerValue,
  roundTime,
  shiftDay,
  shiftDayByMonths,
  shiftMonth,
  timeOrNow,
  weekdayNames,
  weekEdge,
  yearOf,
  type PickerBounds,
  type PickerKind,
  type PickerParts,
} from "./picker-values";
import { TimeSliders } from "./TimeSliders";

/** A day of the calendar (Figma draws none): a teal border and wash on hover, solid teal when chosen, faded when it cannot be picked. */
const DAY_BUTTON = cn(
  "flex h-6 w-full cursor-pointer items-center justify-center rounded-check border border-transparent text-body-sm font-normal text-fg transition-colors outline-none",
  "hover:border-primary hover:bg-primary-light focus-visible:ring-2 focus-visible:ring-focus",
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-25 aria-disabled:hover:border-transparent aria-disabled:hover:bg-transparent",
  "data-today:font-semibold data-today:text-primary-text",
  "data-selected:bg-primary data-selected:font-normal data-selected:text-on-primary data-selected:hover:border-primary data-selected:hover:bg-primary",
);

interface DateTimePanelProps {
  /** The picker's value, as its kind writes it; empty when nothing is chosen. */
  value: string;
  kind: PickerKind;
  withSeconds: boolean;
  bounds: PickerBounds;
  labels: DateTimePickerLabels;
  /** For the names of months and days. */
  locale: Locale;
  /** The time a day gets when it is picked while the value has none. The time now if omitted. */
  defaultTime: string | undefined;
  clearable: boolean;
  showNow: boolean;
  onChange: (value: string) => void;
  onDone: () => void;
}

/**
 * The panel a picker opens: a month with arrows, the days from the locale's first day of the
 * week, the hour, minute and second sliders, and Today or Now, Clear and Done. The keyboard
 * moves through the days, and the month's name opens a month and year list so a date years
 * away is not months of clicking. Every change is sent as it is made; Done only closes. It is
 * mounted when the picker opens, so what it starts from is the value then.
 */
export const DateTimePanel = ({
  value,
  kind,
  withSeconds,
  bounds,
  labels,
  locale,
  defaultTime,
  clearable,
  showNow,
  onChange,
  onDone,
}: DateTimePanelProps) => {
  const direction = useDirection();

  const parts = readPickerValue(value, kind);
  // Today and the time now, as they were when the panel opened.
  const [opened] = useState(() => currentParts());
  const today = opened.day ?? "";
  // The time a day gets, or the sliders show, while the value has none.
  const [fallbackTime] = useState(() => roundTime(timeOrNow(defaultTime), withSeconds));

  const startDay = nearestAllowedDay(parts?.day ?? today, bounds);
  const [viewMonth, setViewMonth] = useState(() => monthOf(startDay));
  const [focusDay, setFocusDay] = useState(startDay);
  const [view, setView] = useState<"days" | "months">("days");

  const gridRef = useRef<HTMLTableElement>(null);
  const monthListRef = useRef<HTMLDivElement>(null);
  // Where the focus goes once the next render is on screen. After a key moves the focused day, the day's button (it
  // may be a new month's). A change of view removes the button that had the focus, which would leave it on the
  // page's body: into the month list, the month on show takes it; back out, the day the keyboard continues from.
  const focusNext = useRef<"day" | "month" | null>(null);

  useEffect(() => {
    const target = focusNext.current;
    if (target === null) return;
    focusNext.current = null;
    (target === "day" ? gridRef.current : monthListRef.current)
      ?.querySelector<HTMLElement>("[data-focus-target]")
      ?.focus();
  });

  const send = (next: PickerParts) => {
    onChange(joinPickerValue(clampPickerParts(next, kind, bounds), kind, withSeconds));
  };

  const pickDay = (day: string) => {
    setFocusDay(day);
    if (!isDayAllowed(day, bounds)) return;
    send({ day, time: kind === "date" ? null : (parts?.time ?? fallbackTime) });
  };

  const setTime = (time: string) => {
    if (kind === "time") send({ day: null, time });
    else if (parts?.day) send({ day: parts.day, time });
  };

  const isNowAllowed = kind === "time" || isDayAllowed(today, bounds);
  const pickNow = () => {
    const now = currentParts();
    const time = roundTime(now.time ?? "00:00:00", withSeconds);
    send(
      kind === "date" ? { day: now.day, time: null } : kind === "time" ? { day: null, time } : { day: now.day, time },
    );
    onDone();
  };

  const goToMonth = (by: number) => {
    setViewMonth((month) => shiftMonth(month, by));
  };

  const moveFocus = (day: string) => {
    focusNext.current = "day";
    setFocusDay(day);
    setViewMonth(monthOf(day));
  };

  const handleGridKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const target = event.target;
    const day = target instanceof HTMLElement ? target.closest<HTMLElement>("[data-day]")?.dataset["day"] : undefined;
    if (day === undefined) return;

    const forward = direction === "rtl" ? -1 : 1;
    const jump = event.shiftKey ? 12 : 1;
    const moves: Record<string, string> = {
      ArrowRight: shiftDay(day, forward),
      ArrowLeft: shiftDay(day, -forward),
      ArrowDown: shiftDay(day, 7),
      ArrowUp: shiftDay(day, -7),
      Home: weekEdge(day, "start", locale),
      End: weekEdge(day, "end", locale),
      PageDown: shiftDayByMonths(day, jump),
      PageUp: shiftDayByMonths(day, -jump),
    };
    const next = Object.hasOwn(moves, event.key) ? moves[event.key] : undefined;
    if (next === undefined) return;
    event.preventDefault();
    moveFocus(next);
  };

  const hasCalendar = kind !== "time";
  // The day button that is in the tab order: the chosen day, or the one the arrow keys last reached.
  const focusTarget = monthOf(focusDay) === viewMonth ? focusDay : `${viewMonth}-01`;
  const isEmpty = parts === null;
  // A day or a day and time must be chosen before Done. A time is always on show, so Done takes it.
  const finish = () => {
    if (kind === "time" && isEmpty) send({ day: null, time: fallbackTime });
    onDone();
  };

  return (
    <div className="w-64 text-body-sm text-fg">
      {hasCalendar && view === "days" ? (
        <>
          <div className="flex h-10 items-center justify-between px-2">
            <Button
              variant="subtle"
              size="small"
              className="text-fg"
              aria-label={labels.previousMonth}
              icon={<ChevronLeft className="rtl:rotate-180" />}
              onClick={() => {
                goToMonth(-1);
              }}
            />
            <button
              type="button"
              aria-label={`${monthTitle(viewMonth, locale)}. ${labels.chooseMonth}`}
              className="cursor-pointer rounded-sm px-2 py-1 text-body-lg font-semibold text-fg outline-none hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus"
              onClick={() => {
                focusNext.current = "month";
                setView("months");
              }}
            >
              {monthTitle(viewMonth, locale)}
            </button>
            <Button
              variant="subtle"
              size="small"
              className="text-fg"
              aria-label={labels.nextMonth}
              icon={<ChevronRight className="rtl:rotate-180" />}
              onClick={() => {
                goToMonth(1);
              }}
            />
          </div>
          <table
            ref={gridRef}
            role="grid"
            aria-label={monthTitle(viewMonth, locale)}
            className="mx-1 w-[calc(100%-0.5rem)] border-collapse"
            onKeyDown={handleGridKeyDown}
          >
            <thead>
              <tr>
                {weekdayNames(locale).map((name) => (
                  <th
                    key={name.long}
                    scope="col"
                    abbr={name.long}
                    className="h-8 text-center text-body-sm font-normal tracking-[0.1rem] text-fg"
                  >
                    {name.narrow}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthWeeks(viewMonth, locale).map((week) => (
                <tr key={week[0]?.day}>
                  {week.map((cell) => {
                    // A day of the month before or after is left blank: it cannot be picked here, and faded text
                    // would be too faint to read.
                    if (!cell.inMonth) return <td key={cell.day} aria-hidden="true" className="p-0" />;
                    const isSelected = parts?.day === cell.day;
                    const isFocusTarget = cell.day === focusTarget;
                    return (
                      <td key={cell.day} aria-selected={isSelected} className="p-0 text-center">
                        <button
                          type="button"
                          aria-label={dayLabel(cell.day, locale)}
                          aria-disabled={!isDayAllowed(cell.day, bounds)}
                          tabIndex={isFocusTarget ? 0 : -1}
                          data-day={cell.day}
                          className={DAY_BUTTON}
                          {...(isSelected ? { "data-selected": "" } : {})}
                          {...(cell.day === today ? { "data-today": "", "aria-current": "date" as const } : {})}
                          {...(isFocusTarget ? { "data-focus-target": "", "data-initial-focus": "" } : {})}
                          onClick={() => {
                            pickDay(cell.day);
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
        </>
      ) : null}

      {hasCalendar && view === "months" ? (
        <>
          <div className="flex h-10 items-center justify-between px-2">
            <Button
              variant="subtle"
              size="small"
              className="text-fg"
              aria-label={labels.previousYear}
              icon={<ChevronLeft className="rtl:rotate-180" />}
              onClick={() => {
                goToMonth(-12);
              }}
            />
            <button
              type="button"
              aria-label={`${yearOf(viewMonth)}. ${labels.backToCalendar}`}
              className="cursor-pointer rounded-sm px-2 py-1 text-body-lg font-semibold text-fg outline-none hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus"
              onClick={() => {
                focusNext.current = "day";
                setView("days");
              }}
            >
              {yearOf(viewMonth)}
            </button>
            <Button
              variant="subtle"
              size="small"
              className="text-fg"
              aria-label={labels.nextYear}
              icon={<ChevronRight className="rtl:rotate-180" />}
              onClick={() => {
                goToMonth(12);
              }}
            />
          </div>
          <div ref={monthListRef} className="grid grid-cols-3 gap-1 px-3 pt-1 pb-3">
            {monthNames(locale).map((name, index) => {
              const month = shiftMonth(`${yearOf(viewMonth)}-01`, index);
              return (
                <button
                  key={month}
                  type="button"
                  aria-label={name.long}
                  className={cn(DAY_BUTTON, "h-9")}
                  {...(parts?.day && monthOf(parts.day) === month ? { "data-selected": "" } : {})}
                  {...(monthOf(today) === month ? { "data-today": "", "aria-current": "date" as const } : {})}
                  {...(month === viewMonth ? { "data-focus-target": "" } : {})}
                  onClick={() => {
                    focusNext.current = "day";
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
        </>
      ) : null}

      {kind !== "date" ? (
        <TimeSliders
          time={parts?.time ?? fallbackTime}
          withSeconds={withSeconds}
          labels={labels}
          disabled={kind === "datetime" && parts === null}
          focusFirst={kind === "time"}
          onChange={setTime}
        />
      ) : null}

      <div className="flex items-center justify-between gap-2 px-3 pt-2 pb-3">
        <span className="flex items-center gap-2">
          {showNow ? (
            <Button variant="primary" size="small" className="shadow-none" disabled={!isNowAllowed} onClick={pickNow}>
              {kind === "date" ? labels.today : labels.now}
            </Button>
          ) : null}
          {clearable ? (
            <Button
              variant="primary"
              size="small"
              className="shadow-none"
              disabled={isEmpty}
              onClick={() => {
                onChange("");
              }}
            >
              {labels.clear}
            </Button>
          ) : null}
        </span>
        <Button
          variant="primary"
          size="small"
          className="shadow-none"
          disabled={isEmpty && kind !== "time"}
          onClick={finish}
        >
          {labels.done}
        </Button>
      </div>
    </div>
  );
};
