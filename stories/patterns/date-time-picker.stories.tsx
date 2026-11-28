import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, screen, waitFor, within } from "storybook/test";
import { he } from "date-fns/locale/he";
import { DateTimePicker, type DateTimePickerLabels } from "@/design-system";
import { findOpenPopup } from "../popup";
import { readingKeys } from "../keyboard";

/** The name of a day's button, "Sunday 15 March 2026", found whole so that 5 is not 15. */
const dayOf = (day: number, month: string) => new RegExp(`^[A-Za-z]+ ${String(day)} ${month} 2026$`);

const meta = {
  title: "Patterns/DateTimePicker",
  component: DateTimePicker,
  args: { value: "2026-03-10", onValueChange: fn(), "aria-label": "Start date" },
  // Controlled, as the picker is used: the story keeps the value and prints it under the field.
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState(initial);
    return (
      <div className="flex flex-col gap-3">
        <DateTimePicker
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
        />
        <code className="text-caption text-fg-secondary">value: "{value}"</code>
      </div>
    );
  },
  argTypes: {
    value: { control: "text" },
    min: { control: "text" },
    max: { control: "text" },
    defaultTime: { control: "text" },
    labels: { control: false },
    locale: { control: false },
  },
  decorators: [
    // Room below for the panel, which opens under the field.
    (Story) => (
      <div className="max-w-80 pb-110">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A date picked from a calendar. The picker is a button and the value is picked, never typed: it is the text
 * a native date input holds ("2026-03-10"), shown in the user's format. The panel offers Today and Done. In a
 * form with a label, use FormDateTimeField, which is built on it.
 */
export const Playground: Story = {};

/** `mode="datetime"` adds the hour and minute sliders; the value is "2026-03-10T09:30". */
export const DateAndTime: Story = {
  args: { mode: "datetime", value: "2026-03-10T09:30", "aria-label": "Starts at" },
};

/** `mode="time"` is the sliders alone; the value is "14:05". */
export const Time: Story = {
  args: { mode: "time", value: "14:05", "aria-label": "Opens at" },
};

/** `showSeconds` adds a seconds slider and the seconds to the value ("14:05:09"). */
export const WithSeconds: Story = {
  args: { mode: "time", showSeconds: true, value: "14:05:09", "aria-label": "Opens at" },
};

/** `min` and `max` grey out the days outside them, which cannot be picked. */
export const WithBounds: Story = {
  args: { min: "2026-03-05", max: "2026-03-20" },
};

/** `display="dayMonth"` shows "24 October", for a date whose year does not matter, such as a season's first day. */
export const DayAndMonth: Story = {
  args: { display: "dayMonth", value: "2026-10-24", "aria-label": "Season starts" },
};

/** `clearable` offers Clear, which empties the value; the field then shows its placeholder. */
export const Clearable: Story = {
  args: { clearable: true },
};

/** With no value the field shows `placeholder`, or "Select". */
export const Empty: Story = {
  args: { value: "", placeholder: "Pick a day" },
};

const HEBREW_LABELS: DateTimePickerLabels = {
  select: "בחר",
  today: "היום",
  now: "עכשיו",
  clear: "נקה",
  done: "בוצע",
  time: "זמן",
  hour: "שעות",
  minute: "דקות",
  second: "שניות",
  previousMonth: "החודש הקודם",
  nextMonth: "החודש הבא",
  previousYear: "השנה הקודמת",
  nextYear: "השנה הבאה",
  chooseMonth: "בחירת חודש ושנה",
  backToCalendar: "חזרה ללוח השנה",
  chooseDate: "בחירת תאריך",
  chooseDateTime: "בחירת תאריך ושעה",
  chooseTime: "בחירת שעה",
};

/**
 * The picker holds no text of its own: `labels` carries every text it shows or announces (English when omitted)
 * and `locale`, a date-fns locale such as `he` from "date-fns/locale/he", the names of months and days. Dates
 * are always written day first and times in 24 hours.
 */
export const Translated: Story = {
  args: { labels: HEBREW_LABELS, locale: he, "aria-label": "תאריך התחלה" },
  globals: { direction: "rtl" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "תאריך התחלה: 10/03/2026" }));
    const panel = await findOpenPopup("dialog", { name: "בחירת תאריך" });
    await expect(within(panel).getByRole("grid", { name: /2026/ })).toBeVisible();
    await expect(within(panel).getByRole("button", { name: "היום" })).toBeVisible();
    await expect(within(panel).getByRole("button", { name: "בוצע" })).toBeVisible();
    await expect(within(panel).getByRole("button", { name: "החודש הבא" })).toBeVisible();
  },
};

/**
 * The panel left open, so the accessibility check reads it too: a day's button is named with its weekday and its
 * number ("Sunday 15 March 2026"), so the name contains the "15" the button shows.
 */
export const OpenPanel: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Start date: 10/03/2026" }));
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    await expect(within(panel).getByRole("button", { name: dayOf(15, "March") })).toBeVisible();
  },
};

/** The three densities, as a form's fields come in. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(["small", "medium", "large"] as const).map((size) => (
        <DateTimePicker
          key={size}
          size={size}
          value="2026-03-10"
          onValueChange={fn()}
          aria-label={`Start date, ${size}`}
        />
      ))}
    </div>
  ),
};

/** Disabled does not open; `invalid` draws the red border, and the message that explains it is the caller's. */
export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <DateTimePicker disabled value="2026-03-10" onValueChange={fn()} aria-label="Disabled date" />
      <DateTimePicker invalid value="" onValueChange={fn()} aria-label="Invalid date" />
    </div>
  ),
};

/** The day button of a date in the open calendar. */
const day = (date: string) => {
  const button = document.querySelector<HTMLElement>(`[data-day="${date}"]`);
  if (!button) throw new Error(`No day ${date} in the calendar`);
  return button;
};

/**
 * The field's name is its label and its value. Opening it puts focus on the chosen day; a click picks a day,
 * the arrow keys move between days and Page Down to the next month, Enter picks, and Escape closes the
 * calendar with focus back on the field. Each change reaches `onValueChange`.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const field = canvas.getByRole("button", { name: "Start date: 10/03/2026" });
    await userEvent.click(field);
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    await expect(within(panel).getByRole("grid", { name: "March 2026" })).toBeVisible();
    await waitFor(() => expect(day("2026-03-10")).toHaveFocus());

    await userEvent.click(within(panel).getByRole("button", { name: dayOf(15, "March") }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("2026-03-15");
    await expect(field).toHaveAccessibleName("Start date: 15/03/2026");

    await waitFor(() => expect(day("2026-03-15")).toHaveFocus());
    await userEvent.keyboard(readingKeys().next);
    await waitFor(() => expect(day("2026-03-16")).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("2026-03-16");
    await userEvent.keyboard("{PageDown}");
    await waitFor(() => expect(day("2026-04-16")).toHaveFocus());
    await expect(within(panel).getByRole("grid", { name: "April 2026" })).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(field).toHaveFocus();
    await expect(canvas.getByText('value: "2026-03-16"')).toBeVisible();
  },
};

/**
 * Enter on the field opens the calendar with the focus on the chosen day. The arrow keys move between days, Home
 * and End to the ends of the week, and the month's name (Shift+Tab twice from the days) opens the list of months
 * with the focus on the month on show; choosing a month goes back to its days with the focus on its first. Escape
 * closes the calendar and gives the focus back to the field.
 */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("button", { name: "Start date: 10/03/2026" });
    field.focus();
    await userEvent.keyboard("{Enter}");
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    await waitFor(() => expect(day("2026-03-10")).toHaveFocus());

    // 10 March 2026 is a Tuesday: its week runs from Sunday the 8th to Saturday the 14th.
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(day("2026-03-14")).toHaveFocus());
    await userEvent.keyboard("{Home}");
    await waitFor(() => expect(day("2026-03-08")).toHaveFocus());

    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });
    await expect(within(panel).getByRole("button", { name: /March 2026\. Choose month and year/ })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(within(panel).getByRole("button", { name: "March" })).toHaveFocus());
    await userEvent.tab();
    await expect(within(panel).getByRole("button", { name: "April" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(within(panel).getByRole("grid", { name: "April 2026" })).toBeVisible();
    await waitFor(() => expect(day("2026-04-01")).toHaveFocus());

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(field).toHaveFocus();
  },
};

/** A day outside `min` and `max` is marked unavailable and a click on it changes nothing; Done closes. */
export const BoundsInteractions: Story = {
  ...WithBounds,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Start date/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    const outside = within(panel).getByRole("button", { name: dayOf(4, "March") });
    await expect(outside).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(outside);
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(within(panel).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

/** Clear empties a clearable picker, and the field then shows its placeholder. */
export const ClearInteractions: Story = {
  ...Clearable,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Start date/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    await userEvent.click(within(panel).getByRole("button", { name: "Clear" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByRole("button", { name: "Start date: Select" })).toBeVisible();
  },
};

/**
 * Moves a time slider as dragging it does. A range input's arrow keys are the browser's own and the test's
 * keyboard does not press them, so the slider's value is set and its change event sent.
 */
const slide = async (slider: HTMLElement, value: number) => {
  await fireEvent.change(slider, { target: { value: String(value) } });
};

/** A time is set with the sliders, each named for what it sets; every move reaches `onValueChange`. */
export const TimeInteractions: Story = {
  ...Time,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Opens at: 14:05" }));
    const panel = await findOpenPopup("dialog", { name: "Choose time" });
    const hour = within(panel).getByRole("slider", { name: "Hour" });
    await waitFor(() => expect(hour).toHaveFocus());
    await expect(hour).toHaveValue("14");

    await slide(hour, 9);
    await slide(within(panel).getByRole("slider", { name: "Minute" }), 45);
    await expect(args.onValueChange).toHaveBeenLastCalledWith("09:45");

    await userEvent.click(within(panel).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByRole("button", { name: "Opens at: 09:45" })).toBeVisible();
  },
};
