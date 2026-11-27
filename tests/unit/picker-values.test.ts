// The date logic of Calendar, DateRangePicker and DateTimePicker: which texts are days, and how the weeks are laid
// out for a locale.
import { ar } from "date-fns/locale/ar";
import { de } from "date-fns/locale/de";
import { enUS } from "date-fns/locale/en-US";
import type { Locale } from "date-fns";
import { describe, expect, it } from "vitest";
import { monthWeeks, readPickerValue, weekdayNames, weekEdge } from "../../src/patterns/DateTimePicker/picker-values";

describe("readPickerValue", () => {
  it("reads a day that exists", () => {
    expect(readPickerValue("2026-02-28", "date")).toEqual({ day: "2026-02-28", time: null });
    expect(readPickerValue("2028-02-29", "date")).toEqual({ day: "2028-02-29", time: null });
  });

  it("refuses a day that cannot be read or does not exist, which the calendar then shows as none", () => {
    for (const text of ["", "2026-13-01", "2026-02-31", "2026-02-29", "2026-1-5", "24/10/2026", "2026-10-24T10:00"]) {
      expect(readPickerValue(text, "date"), text).toBeNull();
    }
  });
});

describe("the weeks of a month", () => {
  const firstDayOfWeek = (month: string, locale?: Locale) => monthWeeks(month, locale)[0]?.[0]?.day;

  it("start on Sunday without a locale and for one whose weeks start on Sunday", () => {
    // 1 October 2026 is a Thursday.
    expect(firstDayOfWeek("2026-10")).toBe("2026-09-27");
    expect(firstDayOfWeek("2026-10", enUS)).toBe("2026-09-27");
    expect(weekdayNames(enUS)[0]?.long).toBe("Sunday");
  });

  it("start on the locale's first day of the week", () => {
    expect(firstDayOfWeek("2026-10", de)).toBe("2026-09-28");
    expect(weekdayNames(de)[0]?.long).toBe("Montag");
    // Arabic weeks start on Saturday.
    expect(firstDayOfWeek("2026-10", ar)).toBe("2026-09-26");
  });

  it("have seven days a row and only the rows the month needs", () => {
    for (const locale of [undefined, enUS, de, ar]) {
      const weeks = monthWeeks("2026-02", locale);
      for (const week of weeks) expect(week).toHaveLength(7);
      expect(weeks.flat().filter((cell) => cell.inMonth)).toHaveLength(28);
    }
  });

  it("send Home and End to the first and last day of the row the day is in", () => {
    for (const locale of [undefined, enUS, de, ar]) {
      for (const week of monthWeeks("2026-10", locale)) {
        const first = week[0]?.day ?? "";
        const last = week[6]?.day ?? "";
        for (const cell of week) {
          expect(weekEdge(cell.day, "start", locale), `${cell.day} ${locale?.code ?? "none"}`).toBe(first);
          expect(weekEdge(cell.day, "end", locale), `${cell.day} ${locale?.code ?? "none"}`).toBe(last);
        }
      }
    }
  });
});
