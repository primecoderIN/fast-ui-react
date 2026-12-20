"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "date-fns";
import { enUS } from "date-fns/locale/en-US";
import { Button } from "../../components/Button/Button";
import { cn } from "../../utils/cn";
import { currentParts, monthNames } from "../DateTimePicker/picker-values";

/** Accessible names for the year navigation buttons of `MonthPicker`. */
export interface MonthPickerLabels {
  previousYear: string;
  nextYear: string;
}

export const ENGLISH_MONTH_PICKER_LABELS: MonthPickerLabels = {
  previousYear: "Previous year",
  nextYear: "Next year",
};

export interface MonthPickerProps {
  /** Selected month in `"yyyy-MM"` format (e.g. `"2026-10"`), or `""` for none. */
  value: string;
  /** Called with the chosen `"yyyy-MM"` string. */
  onValueChange: (value: string) => void;
  /** Earliest selectable month (`"yyyy-MM"` or `"yyyy-MM-dd"`). Earlier months are disabled. */
  min?: string | undefined;
  /** Latest selectable month (`"yyyy-MM"` or `"yyyy-MM-dd"`). Later months are disabled. */
  max?: string | undefined;
  /** Initial year shown when `value` is empty. Defaults to the current year in the browser. */
  defaultYear?: number | undefined;
  /** date-fns locale used for month names. Defaults to English (`enUS`). */
  locale?: Locale | undefined;
  /** Accessible names for the previous/next year buttons. Defaults to English. */
  labels?: MonthPickerLabels | undefined;
  /** Accessible name of the picker group, e.g. "Billing month". */
  "aria-label"?: string | undefined;
  /** Extra classes for the outer box. */
  className?: string | undefined;
}

const MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])/;

const readMonth = (text: string | undefined): string => {
  if (!text) return "";
  const match = MONTH_PATTERN.exec(text);
  return match ? `${match[1]}-${match[2]}` : "";
};

const pad2 = (n: number): string => String(n).padStart(2, "0");
const formatYear = (year: number): string => String(Math.max(1, Math.min(9999, year))).padStart(4, "0");
const monthKey = (year: number, monthIndex: number): string => `${formatYear(year)}-${pad2(monthIndex + 1)}`;

const subscribeToNothing = () => () => {};
const readCurrentMonth = () => (currentParts().day ?? "2026-01-01").slice(0, 7);
const noMonthOnServer = () => null;

const MONTH_BUTTON = cn(
  "flex h-9 w-full cursor-pointer items-center justify-center rounded-check border border-transparent text-body-sm font-normal text-fg transition-colors outline-none",
  "hover:border-primary hover:bg-primary-light focus-visible:ring-2 focus-visible:ring-focus",
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-25 aria-disabled:hover:border-transparent aria-disabled:hover:bg-transparent",
  "data-current:font-semibold data-current:text-primary-text",
  "data-selected:bg-primary data-selected:font-medium data-selected:text-on-primary data-selected:hover:border-primary data-selected:hover:bg-primary",
);

/**
 * A 12-month grid for choosing a billing month or report period (`"yyyy-MM"`). Arrow keys move across months and
 * wrap between years (mirrored in right-to-left), Page Up and Page Down step years, and Home and End jump to January
 * and December.
 */
export const MonthPicker = ({
  value,
  onValueChange,
  min,
  max,
  defaultYear,
  locale = enUS,
  labels = ENGLISH_MONTH_PICKER_LABELS,
  "aria-label": ariaLabel,
  className,
}: MonthPickerProps) => {
  const direction = useDirection();
  const currentMonth = useSyncExternalStore(subscribeToNothing, readCurrentMonth, noMonthOnServer);
  const selected = readMonth(value);
  const minMonth = readMonth(min);
  const maxMonth = readMonth(max);

  const initialYear =
    selected !== ""
      ? Number(selected.slice(0, 4))
      : defaultYear !== undefined && Number.isFinite(defaultYear)
        ? Math.trunc(defaultYear)
        : currentMonth !== null
          ? Number(currentMonth.slice(0, 4))
          : null;

  const [movedYear, setMovedYear] = useState<number | null>(null);
  const [movedIndex, setMovedIndex] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const focusNext = useRef(false);

  const viewYear = movedYear ?? initialYear;
  const defaultIndex =
    selected !== "" && viewYear !== null && Number(selected.slice(0, 4)) === viewYear
      ? Number(selected.slice(5, 7)) - 1
      : currentMonth !== null && viewYear !== null && Number(currentMonth.slice(0, 4)) === viewYear
        ? Number(currentMonth.slice(5, 7)) - 1
        : 0;
  const focusIndex = movedIndex ?? defaultIndex;

  useEffect(() => {
    if (!focusNext.current) return;
    focusNext.current = false;
    gridRef.current?.querySelector<HTMLElement>("[data-focus-target]")?.focus();
  });

  if (viewYear === null) {
    return (
      <div
        role="group"
        {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
        className={cn("w-64 rounded-lg border border-line bg-surface p-2 text-body-sm text-fg", className)}
      />
    );
  }

  const isAllowed = (key: string): boolean => {
    if (minMonth !== "" && key < minMonth) return false;
    if (maxMonth !== "" && key > maxMonth) return false;
    return true;
  };

  const canGoPrev = minMonth === "" || viewYear - 1 >= Number(minMonth.slice(0, 4));
  const canGoNext = maxMonth === "" || viewYear + 1 <= Number(maxMonth.slice(0, 4));

  const moveFocus = (nextYear: number, nextIndex: number) => {
    focusNext.current = true;
    setMovedYear(nextYear);
    setMovedIndex(nextIndex);
  };

  const handleMonthKeyDown = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    const forward = direction === "rtl" ? -1 : 1;

    let deltaMonths: number | null = null;
    if (event.key === "ArrowRight") deltaMonths = forward;
    else if (event.key === "ArrowLeft") deltaMonths = -forward;
    else if (event.key === "ArrowDown") deltaMonths = 3;
    else if (event.key === "ArrowUp") deltaMonths = -3;
    else if (event.key === "PageDown") deltaMonths = 12;
    else if (event.key === "PageUp") deltaMonths = -12;
    else if (event.key === "Home") {
      event.preventDefault();
      moveFocus(viewYear, 0);
      return;
    } else if (event.key === "End") {
      event.preventDefault();
      moveFocus(viewYear, 11);
      return;
    }

    if (deltaMonths === null) return;
    event.preventDefault();
    const total = viewYear * 12 + index + deltaMonths;
    const nextYear = Math.max(1, Math.min(9999, Math.floor(total / 12)));
    const nextIndex = ((total % 12) + 12) % 12;
    moveFocus(nextYear, nextIndex);
  };

  const names = monthNames(locale);

  return (
    <div
      role="group"
      {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
      className={cn("w-64 rounded-lg border border-line bg-surface p-2 text-body-sm text-fg", className)}
    >
      <div className="mb-2 flex h-9 items-center justify-between px-1">
        <Button
          variant="subtle"
          size="small"
          className="text-fg"
          disabled={!canGoPrev}
          aria-label={labels.previousYear}
          icon={<ChevronLeft className="rtl:rotate-180" />}
          onClick={() => {
            setMovedYear(viewYear - 1);
          }}
        />
        <span className="text-body font-semibold text-fg tabular-nums">{formatYear(viewYear)}</span>
        <Button
          variant="subtle"
          size="small"
          className="text-fg"
          disabled={!canGoNext}
          aria-label={labels.nextYear}
          icon={<ChevronRight className="rtl:rotate-180" />}
          onClick={() => {
            setMovedYear(viewYear + 1);
          }}
        />
      </div>

      <div ref={gridRef} className="grid grid-cols-3 gap-1.5">
        {names.map((name, index) => {
          const key = monthKey(viewYear, index);
          const allowed = isAllowed(key);
          const isSelected = key === selected;
          const isCurrent = currentMonth !== null && key === currentMonth;
          const isTarget = index === focusIndex;

          return (
            <button
              key={key}
              type="button"
              data-month-index={index}
              tabIndex={isTarget ? 0 : -1}
              aria-pressed={isSelected}
              aria-disabled={!allowed}
              className={MONTH_BUTTON}
              {...(isSelected ? { "data-selected": "" } : {})}
              {...(isCurrent ? { "data-current": "" } : {})}
              {...(isTarget ? { "data-focus-target": "" } : {})}
              onKeyDown={(event) => {
                handleMonthKeyDown(index, event);
              }}
              onClick={() => {
                setMovedIndex(index);
                if (!allowed) return;
                onValueChange(key);
              }}
            >
              {name.short}
              <span className="sr-only"> {formatYear(viewYear)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
