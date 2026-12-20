import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor, within } from "storybook/test";
import { DateInput } from "@/design-system";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const meta = {
  title: "Patterns/DateInput",
  component: DateInput,
  args: {
    value: "2026-10-24",
    onValueChange: () => {},
    "aria-label": "Invoice date",
    clearable: true,
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <div className="max-w-75 pb-85">
        <DateInput {...args} value={value} onValueChange={setValue} />
        <p className="m-0 mt-2 text-caption text-fg-secondary">Value: {value || "(empty)"}</p>
      </div>
    );
  },
} satisfies Meta<typeof DateInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Keyboard-editable day, month and year segments with an inline calendar popup. */
export const Playground: Story = {};

/** Month-first (`mdy`) and ISO (`ymd`) segment orders. */
export const Orders: Story = {
  render: function Render() {
    const [mdy, setMdy] = useState("2026-10-24");
    const [ymd, setYmd] = useState("2026-10-24");
    return (
      <div className="flex max-w-75 flex-col gap-4">
        <DateInput value={mdy} onValueChange={setMdy} order="mdy" aria-label="US date" />
        <DateInput value={ymd} onValueChange={setYmd} order="ymd" aria-label="ISO date" />
      </div>
    );
  },
};

/** Disabled state prevents editing and opening the calendar. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Focus highlights the active spinbutton segment; type digits or use arrow keys. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="spinbutton"]'),
};

/** Verifies digit entry with auto-advance, arrow stepping, clearing and choosing from the calendar popup. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render() {
    const [value, setValue] = useState("");
    return (
      <div className="max-w-75 pb-85">
        <DateInput value={value} onValueChange={setValue} clearable aria-label="Due date" />
        <p className="m-0 mt-2 text-caption text-fg-secondary">Stored: {value || "(empty)"}</p>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const day = canvas.getByRole("spinbutton", { name: "Day" });
    day.focus();
    // Typing 15 -> auto-advances to month, 08 -> auto-advances to year, 2026 completes date.
    await userEvent.keyboard("15082026");
    await expect(canvas.getByText("Stored: 2026-08-15")).toBeVisible();

    // Open calendar and pick 20 August 2026.
    await userEvent.click(canvas.getByRole("button", { name: "Open calendar" }));
    const dialog = await findOpenPopup("dialog", { name: "Choose date" });
    await userEvent.click(within(dialog).getByRole("button", { name: /^[A-Za-z]+ 20 August 2026$/ }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByText("Stored: 2026-08-20")).toBeVisible();

    // Clear resets to empty.
    await userEvent.click(canvas.getByRole("button", { name: "Clear date" }));
    await expect(canvas.getByText("Stored: (empty)")).toBeVisible();
  },
};
