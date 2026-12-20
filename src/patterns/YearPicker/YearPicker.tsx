"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../../components/Button/Button";
import { cn } from "../../utils/cn";
import { currentParts } from "../DateTimePicker/picker-values";
import { decadeStartOf, decadeYears, isYearAllowed } from "./decade";

/** Accessible names for the decade navigation buttons of `YearPicker`. */
export interface YearPickerLabels {
  previousDecade: string;
  nextDecade: string;
}

export const ENGLISH_YEAR_PICKER_LABELS: YearPickerLabels = {
  previousDecade: "Previous decade",
  nextDecade: "Next decade",
};

export interface YearPickerProps {
  /** Selected four-digit year (e.g. `2026`), or `null` for none. */
  value: number | null;
  /** Called with the chosen year. */
  onValueChange: (value: number) => void;
  /** Earliest selectable year (inclusive). */
  min?: number | undefined;
  /** Latest selectable year (inclusive). */
  max?: number | undefined;
  /** Any year within the decade to show initially when `value` is `null`. Defaults to the current year in the browser. */
  defaultYear?: number | undefined;
  /** Accessible names for the previous/next decade buttons. Defaults to English. */
  labels?: YearPickerLabels | undefined;
  /** Accessible name of the picker group, e.g. "Fiscal year". */
  "aria-label"?: string | undefined;
  /** Extra classes for the outer box. */
  className?: string | undefined;
}

const subscribeToNothing = () => () => {};
const readCurrentYear = () => Number((currentParts().day ?? "2026-01-01").slice(0, 4));
const noYearOnServer = () => null;

const YEAR_BUTTON = cn(
  "flex h-9 w-full cursor-pointer items-center justify-center rounded-check border border-transparent text-body-sm font-normal text-fg tabular-nums transition-colors outline-none",
  "hover:border-primary hover:bg-primary-light focus-visible:ring-2 focus-visible:ring-focus",
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-25 aria-disabled:hover:border-transparent aria-disabled:hover:bg-transparent",
  "data-outside:text-fg-secondary",
  "data-current:font-semibold data-current:text-primary-text",
  "data-selected:bg-primary data-selected:font-medium data-selected:text-on-primary data-selected:hover:border-primary data-selected:hover:bg-primary",
);

/**
 * A decade grid for choosing a year. Arrow keys step years (mirrored in right-to-left), Page Up and Page Down step
 * decades, and Home and End jump to the first and last years of the visible decade.
 */
export const YearPicker = ({
  value,
  onValueChange,
  min,
  max,
  defaultYear,
  labels = ENGLISH_YEAR_PICKER_LABELS,
  "aria-label": ariaLabel,
  className,
}: YearPickerProps) => {
  const direction = useDirection();
  const currentYear = useSyncExternalStore(subscribeToNothing, readCurrentYear, noYearOnServer);

  const initialYear =
    value !== null && Number.isFinite(value)
      ? Math.trunc(value)
      : defaultYear !== undefined && Number.isFinite(defaultYear)
        ? Math.trunc(defaultYear)
        : currentYear;

  const [movedDecade, setMovedDecade] = useState<number | null>(null);
  const [movedYear, setMovedYear] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const focusNext = useRef(false);

  const decadeStart = movedDecade ?? (initialYear !== null ? decadeStartOf(initialYear) : null);
  const focusYear =
    movedYear ??
    (initialYear !== null && decadeStart !== null && initialYear >= decadeStart - 1 && initialYear <= decadeStart + 10
      ? initialYear
      : decadeStart);

  useEffect(() => {
    if (!focusNext.current) return;
    focusNext.current = false;
    gridRef.current?.querySelector<HTMLElement>("[data-focus-target]")?.focus();
  });

  if (decadeStart === null || focusYear === null) {
    return (
      <div
        role="group"
        {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
        className={cn("w-64 rounded-lg border border-line bg-surface p-2 text-body-sm text-fg", className)}
      />
    );
  }

  const cells = decadeYears(decadeStart);
  const effectiveFocusYear = focusYear >= decadeStart - 1 && focusYear <= decadeStart + 10 ? focusYear : decadeStart;

  const canGoPrev = min === undefined || !Number.isFinite(min) || decadeStart - 1 >= Math.trunc(min);
  const canGoNext = max === undefined || !Number.isFinite(max) || decadeStart + 10 <= Math.trunc(max);

  const moveFocus = (nextYear: number) => {
    const clamped = Math.max(1, Math.min(9999, nextYear));
    focusNext.current = true;
    setMovedYear(clamped);
    if (clamped < decadeStart || clamped > decadeStart + 9) {
      setMovedDecade(decadeStartOf(clamped));
    }
  };

  const handleYearKeyDown = (year: number, event: KeyboardEvent<HTMLButtonElement>) => {
    const forward = direction === "rtl" ? -1 : 1;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveFocus(year + forward);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveFocus(year - forward);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      moveFocus(year + 3);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveFocus(year - 3);
    } else if (event.key === "PageDown") {
      event.preventDefault();
      moveFocus(year + 10);
    } else if (event.key === "PageUp") {
      event.preventDefault();
      moveFocus(year - 10);
    } else if (event.key === "Home") {
      event.preventDefault();
      moveFocus(decadeStart);
    } else if (event.key === "End") {
      event.preventDefault();
      moveFocus(decadeStart + 9);
    }
  };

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
          aria-label={labels.previousDecade}
          icon={<ChevronLeft className="rtl:rotate-180" />}
          onClick={() => {
            setMovedDecade(decadeStart - 10);
            setMovedYear(decadeStart - 10);
          }}
        />
        <span dir="ltr" className="text-body font-semibold text-fg tabular-nums">
          {decadeStart} – {decadeStart + 9}
        </span>
        <Button
          variant="subtle"
          size="small"
          className="text-fg"
          disabled={!canGoNext}
          aria-label={labels.nextDecade}
          icon={<ChevronRight className="rtl:rotate-180" />}
          onClick={() => {
            setMovedDecade(decadeStart + 10);
            setMovedYear(decadeStart + 10);
          }}
        />
      </div>

      <div ref={gridRef} className="grid grid-cols-3 gap-1.5">
        {cells.map((cell) => {
          const allowed = isYearAllowed(cell.year, min, max);
          const isSelected = value !== null && Math.trunc(value) === cell.year;
          const isCurrent = currentYear !== null && cell.year === currentYear;
          const isTarget = cell.year === effectiveFocusYear;

          return (
            <button
              key={cell.year}
              type="button"
              data-year={cell.year}
              tabIndex={isTarget ? 0 : -1}
              aria-pressed={isSelected}
              aria-disabled={!allowed}
              className={YEAR_BUTTON}
              {...(!cell.inDecade ? { "data-outside": "" } : {})}
              {...(isSelected ? { "data-selected": "" } : {})}
              {...(isCurrent ? { "data-current": "" } : {})}
              {...(isTarget ? { "data-focus-target": "" } : {})}
              onKeyDown={(event) => {
                handleYearKeyDown(cell.year, event);
              }}
              onClick={() => {
                setMovedYear(cell.year);
                if (!cell.inDecade) {
                  setMovedDecade(decadeStartOf(cell.year));
                }
                if (!allowed) return;
                onValueChange(cell.year);
              }}
            >
              {cell.year}
            </button>
          );
        })}
      </div>
    </div>
  );
};
