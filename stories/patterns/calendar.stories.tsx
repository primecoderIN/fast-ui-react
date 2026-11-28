import { useState, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { enGB } from "date-fns/locale/en-GB";
import { Calendar, type CalendarProps, type DateRangeValue } from "@/design-system";
import { readingKeys } from "../keyboard";

/** The name of a day's button, "Saturday 24 October 2026", found whole so that 5 is not 25. */
const dayOf = (day: number, month = "October") => new RegExp(`^[A-Za-z]+ ${String(day)} ${month} 2026$`);

/** What a story sets: either mode's props, with `value` as where it starts. The story holds the value. */
type Args = { mode?: "single" | "range"; value?: string | DateRangeValue } & Omit<
  CalendarProps,
  "mode" | "value" | "onValueChange"
> & {
    onValueChange: (value: string | DateRangeValue) => void;
  };

// Controlled: the story keeps the day or range and prints it under the calendar. A fixed month keeps the days the
// same whenever the test runs.
const meta = {
  title: "Patterns/Calendar",
  component: Calendar as unknown as ComponentType<Args>,
  render: function Render({ value: initial, onValueChange, mode = "single", ...args }: Args) {
    const [value, setValue] = useState<string | DateRangeValue>(
      initial ?? (mode === "range" ? { start: "", end: "" } : ""),
    );
    return (
      <div className="flex flex-col gap-3">
        {mode === "range" ? (
          <Calendar
            {...args}
            mode="range"
            value={value as DateRangeValue}
            onValueChange={(next) => {
              setValue(next);
              onValueChange(next);
            }}
          />
        ) : (
          <Calendar
            {...args}
            value={value as string}
            onValueChange={(next) => {
              setValue(next);
              onValueChange(next);
            }}
          />
        )}
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  args: { defaultMonth: "2026-10", "aria-label": "Calendar", onValueChange: fn() },
  argTypes: { labels: { control: false }, locale: { control: false } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The day of a button is its accessible name, written in full, with the number as a word: "Saturday 24 October 2026". */
export const Playground: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: dayOf(24) }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("2026-10-24");
    await expect(canvas.getByText('value: "2026-10-24"')).toBeVisible();
    await expect(canvas.getByRole("button", { name: dayOf(24) }).closest("td")).toHaveAttribute(
      "aria-selected",
      "true",
    );
  },
};

export const WithValue: Story = { args: { value: "2026-10-24" } };

/** `mode="range"`: the first click is the start, the second the end, and the days between are tinted. */
export const Range: Story = {
  args: { mode: "range" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: dayOf(5) }));
    await expect(canvas.getByText('value: {"start":"2026-10-05","end":""}')).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: dayOf(12) }));
    await expect(canvas.getByText('value: {"start":"2026-10-05","end":"2026-10-12"}')).toBeVisible();
    await expect(canvas.getByRole("button", { name: dayOf(8) })).toHaveAttribute("data-in-range", "");
    await expect(canvas.getByRole("button", { name: dayOf(13) })).not.toHaveAttribute("data-in-range");
    // A click before the start, or after a finished range, begins a new range.
    await userEvent.click(canvas.getByRole("button", { name: dayOf(20) }));
    await expect(canvas.getByText('value: {"start":"2026-10-20","end":""}')).toBeVisible();
  },
};

/** Days outside `min` and `max` are greyed out and cannot be picked. */
export const Bounded: Story = {
  args: { min: "2026-10-10", max: "2026-10-20" },
  play: async ({ canvas, userEvent, args }) => {
    const early = canvas.getByRole("button", { name: dayOf(5) });
    await expect(early).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(early);
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: dayOf(15) }));
    await expect(args.onValueChange).toHaveBeenCalledWith("2026-10-15");
  },
};

/** The arrow keys move between days (the other way in right to left), Page Down and Page Up between months. */
export const Keyboard: Story = {
  args: { value: "2026-10-24" },
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole("button", { name: dayOf(24) }).focus();
    await userEvent.keyboard(readingKeys().next);
    await expect(canvas.getByRole("button", { name: dayOf(25) })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("button", { name: dayOf(1, "November") })).toHaveFocus();
    await expect(canvas.getByRole("grid", { name: "November 2026" })).toBeVisible();
    await userEvent.keyboard("{PageUp}");
    await expect(canvas.getByRole("grid", { name: "October 2026" })).toBeVisible();
  },
};

/** The buttons change the month, and the month's name opens a list of months, so a date years away is quick to reach. */
export const Navigation: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await expect(canvas.getByRole("grid", { name: "November 2026" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /November 2026\. Choose month and year/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Next year" }));
    await userEvent.click(canvas.getByRole("button", { name: "March" }));
    await expect(canvas.getByRole("grid", { name: "March 2027" })).toBeVisible();
  },
};

/**
 * The month's name opens the list of months with the focus on the month on show; choosing a month goes back to its
 * days with the focus on its first, where the arrow keys carry on and Enter picks. The year's button goes back to
 * the days too, with the focus on the day the keyboard left.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /October 2026\. Choose month and year/ }));
    await expect(canvas.getByRole("button", { name: "October" })).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: "March" }));
    await expect(canvas.getByRole("grid", { name: "March 2026" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: dayOf(1, "March") })).toHaveFocus();

    await userEvent.keyboard(readingKeys().next);
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("2026-03-02");

    await userEvent.click(canvas.getByRole("button", { name: /March 2026\. Choose month and year/ }));
    await expect(canvas.getByRole("button", { name: "March" })).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: "2026. Back to the calendar" }));
    await expect(canvas.getByRole("button", { name: dayOf(2, "March") })).toHaveFocus();
  },
};

/**
 * With a `locale` whose weeks start on Monday (`enGB` from "date-fns/locale/en-GB" here) the weeks do too, and Home
 * and End go to the Monday and the Sunday of the week.
 */
export const WeekFromMonday: Story = {
  args: { locale: enGB, value: "2026-10-24" },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole("columnheader")[0]).toHaveAttribute("abbr", "Monday");
    canvas.getByRole("button", { name: dayOf(24) }).focus();
    await userEvent.keyboard("{Home}");
    await expect(canvas.getByRole("button", { name: dayOf(19) })).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("button", { name: dayOf(25) })).toHaveFocus();
  },
};

/** Without a value or `defaultMonth` the calendar opens on this month, with today marked as the current date. */
export const ThisMonth: Story = {
  tags: ["!autodocs"],
  render: (args) => <Calendar value="" onValueChange={args.onValueChange} aria-label="Calendar" />,
  play: async ({ canvasElement }) => {
    const today = canvasElement.querySelector("[data-today]");
    await expect(today).not.toBeNull();
    await expect(today).toHaveAttribute("aria-current", "date");
    await expect(today).toHaveAttribute("tabindex", "0");
  },
};

/**
 * A day that cannot be read ("2026-13-01") or does not exist ("2026-02-31") is no day: nothing is picked, the
 * calendar opens on `defaultMonth` (or this month), and the keyboard still has a day to start from.
 */
export const UnreadableValue: Story = {
  args: { value: "2026-02-31" },
  tags: ["!autodocs"],
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("grid", { name: "October 2026" })).toBeVisible();
    await expect(canvasElement.querySelectorAll('[data-day][tabindex="0"]')).toHaveLength(1);
    await expect(canvasElement.querySelector("[data-selected]")).toBeNull();
  },
};

export const UnreadableRange: Story = {
  args: { mode: "range", value: { start: "2026-13-01", end: "" } },
  tags: ["!autodocs"],
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("grid", { name: "October 2026" })).toBeVisible();
    await expect(canvasElement.querySelector("[data-selected]")).toBeNull();
    await expect(canvasElement.querySelector("[data-in-range]")).toBeNull();
  },
};
