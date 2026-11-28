import {
  addDays,
  addMonths,
  eachDayOfInterval,
  eachMonthOfInterval,
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  getDate,
  isExists,
  parseISO,
  set,
  startOfMonth,
  startOfWeek,
  startOfYear,
  type Locale,
} from "date-fns";

/*
 * What a date and time picker needs to know about dates. The picker holds its
 * value as the text a native input holds ("2026-10-24", "2026-10-24T14:05",
 * "14:05"), so it is a wall-clock value with no time zone in it: nothing here
 * converts between zones; turning such a value into a moment and back is the
 * caller's.
 *
 * A day is "yyyy-MM-dd" and a time of day is "HH:mm:ss" (seconds always present
 * inside; a picker without seconds writes ":00"), so two values of one kind
 * compare correctly as plain strings. A time of day is never kept as a Date: a
 * time that does not exist on some day (02:30 where the clocks jump) is still a
 * time someone can ask for.
 */

/** What the picker holds: a day, a day and a time, or a time. */
export type PickerKind = "date" | "datetime" | "time";

/** A value taken apart. The part the kind does not hold is null. */
export interface PickerParts {
  /** "yyyy-MM-dd" */
  day: string | null;
  /** "HH:mm:ss" */
  time: string | null;
}

const DAY_FORMAT = "yyyy-MM-dd";
const MONTH_FORMAT = "yyyy-MM";
const DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;
/** A date for a time of day alone, only to let date-fns write it. */
const CLOCK_DAY = "2000-01-01";
const START_OF_DAY = "00:00:00";
const END_OF_DAY = "23:59:59";

/** The day, if it is one that exists ("2026-02-31" is not). */
const readDay = (text: string): string | null => {
  const match = DAY_PATTERN.exec(text);
  if (!match) return null;
  return isExists(Number(match[1]), Number(match[2]) - 1, Number(match[3])) ? text : null;
};

/** "HH:mm:ss", from "HH:mm" or "HH:mm:ss"; null for anything else (no "24:00", no "9:5"). */
const readTime = (text: string): string | null => {
  const match = TIME_PATTERN.exec(text);
  return match ? `${match[1]}:${match[2]}:${match[3] ?? "00"}` : null;
};

/**
 * The moment a day ("yyyy-MM-dd") and a time ("HH:mm:ss") stand for in the viewer's zone:
 * an ISO text without a zone is local time to date-fns. A time the clocks skip is the
 * moment as far past the jump (02:30 is 03:30 where they jump from 02:00 to 03:00).
 * Days that do not exist are refused before this.
 */
const toDate = (day: string, time: string | null = null): Date => parseISO(`${day}T${time ?? START_OF_DAY}`);

/** The value as parts, or null for an empty or unreadable one, or one of another kind. */
export const readPickerValue = (value: string, kind: PickerKind): PickerParts | null => {
  if (kind === "date") {
    const day = readDay(value);
    return day === null ? null : { day, time: null };
  }
  if (kind === "time") {
    const time = readTime(value);
    return time === null ? null : { day: null, time };
  }
  const [dayText = "", timeText = ""] = value.split("T");
  const day = readDay(dayText);
  const time = readTime(timeText);
  return day === null || time === null ? null : { day, time };
};

/** The text of a value, with or without seconds; empty if a part the kind needs is missing. */
export const joinPickerValue = ({ day, time }: PickerParts, kind: PickerKind, withSeconds: boolean): string => {
  const clock = time === null ? null : withSeconds ? time : time.slice(0, 5);
  if (kind === "date") return day ?? "";
  if (kind === "time") return clock ?? "";
  return day === null || clock === null ? "" : `${day}T${clock}`;
};

/** A time with its seconds set to ":00" unless the picker has seconds. */
export const roundTime = (time: string, withSeconds: boolean): string =>
  withSeconds ? time : `${time.slice(0, 5)}:00`;

/** Today and the time now. */
export const currentParts = (now: Date = new Date()): PickerParts => ({
  day: format(now, DAY_FORMAT),
  time: format(now, "HH:mm:ss"),
});

/** The time of day a text names ("00:00", "23:59:59"), or the time now if it names none. */
export const timeOrNow = (text: string | undefined): string =>
  (text === undefined ? null : readTime(text)) ?? currentParts().time ?? START_OF_DAY;

/** The hour, minute and second of "HH:mm:ss". */
export const clockOf = (time: string): { hour: number; minute: number; second: number } => {
  const [hour = 0, minute = 0, second = 0] = time.split(":").map(Number);
  return { hour, minute, second };
};

/** "HH:mm:ss" for an hour, a minute and a second. */
export const timeOf = (hour: number, minute: number, second: number): string =>
  format(set(toDate(CLOCK_DAY), { hours: hour, minutes: minute, seconds: second }), "HH:mm:ss");

/* ---------- The allowed range ---------- */

/** The earliest and latest value the picker accepts, as parts. Either may be missing. */
export interface PickerBounds {
  min: PickerParts | null;
  max: PickerParts | null;
}

const readBound = (text: string | undefined, kind: PickerKind, edge: "min" | "max"): PickerParts | null => {
  if (text === undefined || text === "") return null;
  const whole = readPickerValue(text, kind);
  if (whole) return whole;
  // A bare day as the bound of a date-and-time picker is that day's first or last moment.
  const day = kind === "datetime" ? readDay(text) : null;
  return day === null ? null : { day, time: edge === "min" ? START_OF_DAY : END_OF_DAY };
};

/**
 * The range from the `min` and `max` texts, which are written as the picker's value is
 * (and, for a date and time, may be a day alone). One that cannot be read is no limit.
 */
export const readBounds = (min: string | undefined, max: string | undefined, kind: PickerKind): PickerBounds => ({
  min: readBound(min, kind, "min"),
  max: readBound(max, kind, "max"),
});

/** The text two values of one kind are compared by. */
const comparable = (parts: PickerParts, kind: PickerKind): string =>
  kind === "date" ? (parts.day ?? "") : kind === "time" ? (parts.time ?? "") : `${parts.day ?? ""}T${parts.time ?? ""}`;

/** The value held inside the range: one outside it becomes the nearer limit. A value still missing a part is left as it is. */
export const clampPickerParts = (parts: PickerParts, kind: PickerKind, { min, max }: PickerBounds): PickerParts => {
  const key = comparable(parts, kind);
  if (kind !== "time" && parts.day === null) return parts;
  if (kind !== "date" && parts.time === null) return parts;
  if (min && key < comparable(min, kind)) return min;
  if (max && key > comparable(max, kind)) return max;
  return parts;
};

/** Before every day and after every day: the limits of a range that has none. */
const FIRST_DAY = "0000-01-01";
const LAST_DAY = "9999-12-31";

/** Whether a day may be picked (a day-and-time range allows all of its first and last days). */
export const isDayAllowed = (day: string, { min, max }: PickerBounds): boolean =>
  day >= (min?.day ?? FIRST_DAY) && day <= (max?.day ?? LAST_DAY);

/** The day, or the nearest day inside the range if it is outside. */
export const nearestAllowedDay = (day: string, { min, max }: PickerBounds): string => {
  const earliest = min?.day ?? FIRST_DAY;
  const latest = max?.day ?? LAST_DAY;
  return day < earliest ? earliest : day > latest ? latest : day;
};

/* ---------- The calendar ---------- */

export interface CalendarCell {
  /** "yyyy-MM-dd" */
  day: string;
  /** The day of the month, 1 to 31. */
  date: number;
  /** False for the days of the neighbouring months that fill the first and last weeks. */
  inMonth: boolean;
}

/**
 * The day a week starts on: the locale's (Monday for `de` or `enGB`), or Sunday for a locale that names none and
 * when no locale is given.
 */
const weekOf = (locale: Locale | undefined) => ({ weekStartsOn: locale?.options?.weekStartsOn ?? 0 });

/**
 * The weeks of a month ("yyyy-MM"), from the locale's first day of the week (Sunday without one), with only as
 * many weeks as the month needs (4 to 6).
 */
export const monthWeeks = (month: string, locale?: Locale): CalendarCell[][] => {
  const first = startOfMonth(toDate(`${month}-01`));
  const days = eachDayOfInterval({
    start: startOfWeek(first, weekOf(locale)),
    end: endOfWeek(endOfMonth(first), weekOf(locale)),
  });
  const weeks: CalendarCell[][] = [];
  for (let start = 0; start < days.length; start += 7) {
    weeks.push(
      days.slice(start, start + 7).map((date) => ({
        day: format(date, DAY_FORMAT),
        date: getDate(date),
        inMonth: format(date, MONTH_FORMAT) === month,
      })),
    );
  }
  return weeks;
};

/** The month ("yyyy-MM") of a day. */
export const monthOf = (day: string): string => day.slice(0, 7);

/** The month ("yyyy-MM") a number of months from another. */
export const shiftMonth = (month: string, by: number): string =>
  format(addMonths(toDate(`${month}-01`), by), MONTH_FORMAT);

/** The day a number of days from another. */
export const shiftDay = (day: string, by: number): string => format(addDays(toDate(day), by), DAY_FORMAT);

/** The same day of the month a number of months away, or the last day of a shorter month (31 Jan + 1 is 28 Feb). */
export const shiftDayByMonths = (day: string, by: number): string => format(addMonths(toDate(day), by), DAY_FORMAT);

/** The first or last day of the day's week, as `monthWeeks` lays the weeks out (Sunday and Saturday without a locale). */
export const weekEdge = (day: string, edge: "start" | "end", locale?: Locale): string =>
  format((edge === "start" ? startOfWeek : endOfWeek)(toDate(day), weekOf(locale)), DAY_FORMAT);

/** The names of the week's days from the locale's first day of the week: "S" and "Sunday" first in English. */
export const weekdayNames = (locale: Locale): { narrow: string; long: string }[] =>
  eachDayOfInterval({
    start: startOfWeek(toDate(CLOCK_DAY), weekOf(locale)),
    end: endOfWeek(toDate(CLOCK_DAY), weekOf(locale)),
  }).map((day) => ({ narrow: format(day, "EEEEE", { locale }), long: format(day, "EEEE", { locale }) }));

/** The names of the twelve months from January: "Jan" and "January" in English. */
export const monthNames = (locale: Locale): { short: string; long: string }[] =>
  eachMonthOfInterval({ start: startOfYear(toDate(CLOCK_DAY)), end: endOfYear(toDate(CLOCK_DAY)) }).map((month) => ({
    short: format(month, "LLL", { locale }),
    long: format(month, "LLLL", { locale }),
  }));

/** "October 2026" for "2026-10". */
export const monthTitle = (month: string, locale: Locale): string =>
  format(toDate(`${month}-01`), "LLLL yyyy", { locale });

/** "2026" for "2026-10". */
export const yearOf = (month: string): string => month.slice(0, 4);

/**
 * "Saturday 24 October 2026" for "2026-10-24": the name of a day's button. The day's number stays a word of the
 * name, so the name contains the text the button shows (WCAG 2.5.3 Label in Name); the long date "Saturday,
 * October 24th, 2026" does not.
 */
export const dayLabel = (day: string, locale: Locale): string => format(toDate(day), "EEEE d MMMM yyyy", { locale });

/* ---------- Showing a value ---------- */

export interface PickerDisplay {
  withSeconds: boolean;
  /** For a day: "24 October" and not "24/10/2026", for a date whose year does not matter (a season's first day). */
  dayMonth: boolean;
  locale: Locale;
}

/**
 * The value as the picker shows it: "24/10/2026", "24/10/2026 14:05" or "14:05" (day first, 24-hour,
 * whatever the locale), with ":09" if it has seconds. Empty for an unreadable value.
 */
export const formatPickerValue = (
  value: string,
  kind: PickerKind,
  { withSeconds, dayMonth, locale }: PickerDisplay,
): string => {
  const parts = readPickerValue(value, kind);
  if (!parts) return "";

  const clock = withSeconds ? "HH:mm:ss" : "HH:mm";
  const pattern =
    kind === "time" ? clock : kind === "date" ? (dayMonth ? "dd MMMM" : "dd/MM/yyyy") : `dd/MM/yyyy ${clock}`;
  return format(toDate(parts.day ?? CLOCK_DAY, parts.time), pattern, { locale });
};
