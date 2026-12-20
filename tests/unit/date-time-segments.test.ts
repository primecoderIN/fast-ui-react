import { describe, expect, it } from "vitest";
import {
  daysInMonth,
  formatDateValue,
  parseDateValue,
  parsePastedDate,
  stepDateSegment,
  typeDateDigit,
} from "../../src/patterns/DateInput/date-segments";
import {
  formatTimeValue,
  parsePastedTime,
  parseTimeValue,
  stepTimeSegment,
  to12Hour,
  to24Hour,
  typeTimeDigit,
} from "../../src/patterns/TimeInput/time-segments";
import { decadeStartOf, decadeYears, isYearAllowed } from "../../src/patterns/YearPicker/decade";

describe("date-segments", () => {
  it("parses and formats valid ISO dates and rejects impossible days", () => {
    expect(parseDateValue("2026-10-24")).toEqual({ day: 24, month: 10, year: 2026 });
    expect(parseDateValue("2026-02-31")).toEqual({ day: null, month: null, year: null });
    expect(formatDateValue({ day: 5, month: 3, year: 2026 })).toBe("2026-03-05");
    expect(formatDateValue({ day: 31, month: 2, year: 2026 })).toBe("");
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2026, 2)).toBe(28);
  });

  it("steps segments and clamps day when entering a shorter month", () => {
    const fallback = { day: 15, month: 6, year: 2026 };
    expect(stepDateSegment({ day: 31, month: 1, year: 2026 }, "month", 1, fallback)).toEqual({
      day: 28,
      month: 2,
      year: 2026,
    });
    expect(stepDateSegment({ day: 1, month: 1, year: 2026 }, "day", -1, fallback)).toEqual({
      day: 31,
      month: 1,
      year: 2026,
    });
  });

  it("auto-advances when typed digits complete a segment", () => {
    const start = { day: null, month: null, year: null };
    expect(typeDateDigit(start, "day", 4, "")).toEqual({
      parts: { day: 4, month: null, year: null },
      nextBuffer: "",
      advance: true,
    });
    const first = typeDateDigit(start, "day", 2, "");
    expect(first.advance).toBe(false);
    expect(typeDateDigit(first.parts, "day", 5, first.nextBuffer)).toEqual({
      parts: { day: 25, month: null, year: null },
      nextBuffer: "",
      advance: true,
    });
  });

  it("parses pasted ISO and localized slash dates", () => {
    expect(parsePastedDate("2026-10-24", "dmy")).toBe("2026-10-24");
    expect(parsePastedDate("24/10/2026", "dmy")).toBe("2026-10-24");
    expect(parsePastedDate("10/24/2026", "mdy")).toBe("2026-10-24");
    expect(parsePastedDate("31/02/2026", "dmy")).toBeNull();
  });
});

describe("time-segments", () => {
  it("converts cleanly between 12-hour and 24-hour clocks", () => {
    expect(to12Hour(0)).toEqual({ hour12: 12, period: "am" });
    expect(to12Hour(12)).toEqual({ hour12: 12, period: "pm" });
    expect(to12Hour(15)).toEqual({ hour12: 3, period: "pm" });
    expect(to24Hour(12, "am")).toBe(0);
    expect(to24Hour(12, "pm")).toBe(12);
    expect(to24Hour(3, "pm")).toBe(15);
  });

  it("parses, formats, steps and types time segments", () => {
    const parts = parseTimeValue("14:30:15");
    expect(parts).toEqual({ hour: 14, minute: 30, second: 15, period: "pm" });
    expect(formatTimeValue(parts, false)).toBe("14:30");
    expect(formatTimeValue(parts, true)).toBe("14:30:15");

    expect(stepTimeSegment(parts, "period", 1, 12).hour).toBe(2);
    expect(stepTimeSegment({ hour: 23, minute: 0, second: 0, period: "pm" }, "hour", 1, 24).hour).toBe(0);

    const typed = typeTimeDigit({ hour: null, minute: null, second: null, period: "am" }, "hour", 1, "", 24);
    expect(typed.advance).toBe(false);
    expect(typeTimeDigit(typed.parts, "hour", 8, typed.nextBuffer, 24)).toMatchObject({
      parts: { hour: 18, period: "pm" },
      advance: true,
    });
  });

  it("parses pasted 24h and 12h times", () => {
    expect(parsePastedTime("14:05", false)).toBe("14:05");
    expect(parsePastedTime("2:05 PM", false)).toBe("14:05");
    expect(parsePastedTime("12:30:45 am", true)).toBe("00:30:45");
    expect(parsePastedTime("25:00", false)).toBeNull();
  });
});

describe("decade helpers", () => {
  it("computes decade start, 12-cell grid and bounds", () => {
    expect(decadeStartOf(2026)).toBe(2020);
    expect(decadeStartOf(2000)).toBe(2000);
    const cells = decadeYears(2026);
    expect(cells).toHaveLength(12);
    expect(cells[0]).toEqual({ year: 2019, inDecade: false });
    expect(cells[1]).toEqual({ year: 2020, inDecade: true });
    expect(cells[10]).toEqual({ year: 2029, inDecade: true });
    expect(cells[11]).toEqual({ year: 2030, inDecade: false });
    expect(isYearAllowed(2025, 2020, 2030)).toBe(true);
    expect(isYearAllowed(2019, 2020, 2030)).toBe(false);
  });
});
