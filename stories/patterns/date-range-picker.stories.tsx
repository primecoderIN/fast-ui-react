import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { DateRangePicker, type DateRangeValue } from "@/design-system";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

/** The name of a day's button, "Saturday 24 October 2026", found whole so that 5 is not 25. */
const dayOf = (day: number, month = "October") => new RegExp(`^[A-Za-z]+ ${String(day)} ${month} 2026$`);

// Controlled: the story keeps the range and prints it under the field.
const meta = {
  title: "Patterns/DateRangePicker",
  component: DateRangePicker,
  args: { value: { start: "", end: "" }, onValueChange: fn(), "aria-label": "Stay" },
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState<DateRangeValue>(initial);
    return (
      <div className="flex flex-col gap-3">
        <DateRangePicker
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
        />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  decorators: [
    (Story) => (
      <div className="max-w-90 pb-95">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DateRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithRange: Story = { args: { value: { start: "2026-10-05", end: "2026-10-12" } } };

export const Invalid: Story = { args: { invalid: true } };

export const Disabled: Story = { args: { disabled: true, value: { start: "2026-10-05", end: "2026-10-12" } } };

/** Enter or Space opens the calendar with focus on a day; the arrow keys move between days. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** The first click picks the start, the second the end, and the calendar closes. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { value: { start: "2026-10-05", end: "2026-10-12" } },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^Stay:/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose dates" });
    await userEvent.click(within(panel).getByRole("button", { name: dayOf(20) }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ start: "2026-10-20", end: "" });
    // Still open: the end is not picked yet.
    await expect(screen.getByRole("dialog", { name: "Choose dates" })).toBeVisible();
    await userEvent.click(within(panel).getByRole("button", { name: dayOf(25) }));
    await expect(canvas.getByText('value: {"start":"2026-10-20","end":"2026-10-25"}')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByRole("button", { name: /^Stay:/ })).toHaveTextContent("–");
  },
};
