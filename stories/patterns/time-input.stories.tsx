import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor, within } from "storybook/test";
import { TimeInput } from "@/design-system";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const meta = {
  title: "Patterns/TimeInput",
  component: TimeInput,
  args: {
    value: "14:30",
    onValueChange: () => {},
    "aria-label": "Meeting time",
    clearable: true,
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <div className="max-w-75 pb-65">
        <TimeInput {...args} value={value} onValueChange={setValue} />
        <p className="m-0 mt-2 text-caption text-fg-secondary">Stored (24h): {value || "(empty)"}</p>
      </div>
    );
  },
} satisfies Meta<typeof TimeInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Keyboard-editable 24-hour time segments with an optional slider popover. */
export const Playground: Story = {};

/** 12-hour format with an AM/PM spinbutton while still storing 24-hour `"HH:mm"`. */
export const TwelveHour: Story = {
  args: { hourCycle: 12, value: "14:30" },
};

/** With seconds (`"HH:mm:ss"`). */
export const WithSeconds: Story = {
  args: { showSeconds: true, value: "09:15:45" },
};

/** Disabled state prevents editing and opening the sliders. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Focus highlights the hour spinbutton; type digits or step with arrow keys. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="spinbutton"]'),
};

/** Verifies 12-hour keyboard entry, AM/PM toggling, and opening/closing the sliders popover. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render() {
    const [value, setValue] = useState("");
    return (
      <div className="max-w-75 pb-65">
        <TimeInput value={value} onValueChange={setValue} hourCycle={12} clearable aria-label="Reminder time" />
        <p className="m-0 mt-2 text-caption text-fg-secondary">Stored: {value || "(empty)"}</p>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const hour = canvas.getByRole("spinbutton", { name: "Hour" });
    hour.focus();
    // 03 -> auto-advances to minute, 45 -> auto-advances to period, 'p' switches to PM -> 15:45.
    await userEvent.keyboard("0345p");
    await expect(canvas.getByText("Stored: 15:45")).toBeVisible();

    // Open sliders popover and close via Done.
    await userEvent.click(canvas.getByRole("button", { name: "Open time picker" }));
    const dialog = await findOpenPopup("dialog", { name: "Choose time" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    // Clear resets to empty.
    await userEvent.click(canvas.getByRole("button", { name: "Clear time" }));
    await expect(canvas.getByText("Stored: (empty)")).toBeVisible();
  },
};
