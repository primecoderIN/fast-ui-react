import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { MonthPicker } from "@/design-system";
import { keyboardFocus, readingKeys } from "../keyboard";

const meta = {
  title: "Patterns/MonthPicker",
  component: MonthPicker,
  args: {
    value: "2026-10",
    onValueChange: () => {},
    "aria-label": "Billing month",
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <MonthPicker {...args} value={value} onValueChange={setValue} />;
  },
} satisfies Meta<typeof MonthPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A 12-month grid storing `"yyyy-MM"` values. */
export const Playground: Story = {};

/** Bounds (`min` and `max`) disable months outside the reporting range. */
export const Bounded: Story = {
  args: {
    value: "2026-06",
    min: "2026-03",
    max: "2026-09",
  },
};

/** Roving focus lands on the selected month; arrows move across months and Page Up/Down step years. */
export const Keyboard: Story = {
  ...keyboardFocus("[data-focus-target]"),
};

/** Verifies clicking a month, arrow-key navigation across years and disabled bounds. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render() {
    const [month, setMonth] = useState("2026-11");
    return (
      <div className="flex flex-col items-start gap-2">
        <MonthPicker value={month} onValueChange={setMonth} min="2026-02" max="2027-03" aria-label="Report month" />
        <p className="m-0 text-body-sm text-fg-secondary">Selected: {month}</p>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const nov = canvas.getByRole("button", { name: "Nov 2026" });
    await expect(nov).toHaveAttribute("aria-pressed", "true");

    // Disabled month ignores clicks.
    const jan = canvas.getByRole("button", { name: "Jan 2026" });
    await expect(jan).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(jan);
    await expect(canvas.getByText("Selected: 2026-11")).toBeVisible();

    // Move forward twice with arrow keys to wrap into January 2027 and press Enter.
    nov.focus();
    const { next } = readingKeys();
    await userEvent.keyboard(`${next}${next}{Enter}`);
    await expect(canvas.getByText("Selected: 2027-01")).toBeVisible();
  },
};
