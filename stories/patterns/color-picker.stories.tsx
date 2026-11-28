import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { ColorPicker } from "@/design-system";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const LABELS = {
  choose: "Choose a colour",
  area: "Saturation and brightness",
  areaValue: (saturation: number, brightness: number) =>
    `Saturation ${String(saturation)}%, brightness ${String(brightness)}%`,
  hue: "Hue",
  hex: "Hex colour",
};
const SWATCHES = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#6d28d9", "#111827"];

// Controlled: the story keeps the colour and prints it under the button.
const meta = {
  title: "Patterns/ColorPicker",
  component: ColorPicker,
  args: { value: "#6d28d9", onValueChange: fn(), labels: LABELS, swatches: SWATCHES, "aria-label": "Brand colour" },
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState(initial);
    return (
      <div className="flex flex-col gap-3">
        <ColorPicker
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
  decorators: [
    (Story) => (
      <div className="max-w-60 pb-95">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The value is hex text, "#6d28d9"; an empty string shows the placeholder. */
export const Playground: Story = {};

export const Empty: Story = { args: { value: "", placeholder: "Pick a colour" } };

export const WithoutSwatches: Story = { args: { swatches: undefined } };

export const Small: Story = { args: { size: "small" } };

export const Invalid: Story = { args: { invalid: true } };

export const Disabled: Story = { args: { disabled: true } };

/** Enter or Space opens the panel with focus on the colour area. The arrow keys move the area (Shift for a large step), Tab goes on to the hue, the hex text and the swatches. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** Choosing from the panel: the hex text, a swatch, the area and the hue each change the colour. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const trigger = canvas.getByRole("button", { name: "Brand colour: #6d28d9" });
    await userEvent.click(trigger);
    const panel = await findOpenPopup("dialog", { name: "Choose a colour" });
    const within_ = within(panel);

    // The hex text: six digits are a colour at once, and text that is not one is put back on leaving.
    const hex = within_.getByRole("textbox", { name: "Hex colour" });
    await userEvent.clear(hex);
    await userEvent.type(hex, "#ff0000");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("#ff0000");
    await expect(canvas.getByText('value: "#ff0000"')).toBeVisible();
    await userEvent.clear(hex);
    await userEvent.type(hex, "zzz");
    await expect(hex).toHaveAttribute("aria-invalid", "true");
    await userEvent.tab();
    await expect(hex).toHaveValue("#ff0000");

    // A swatch.
    await userEvent.click(within_.getByRole("button", { name: "#10b981" }));
    await expect(canvas.getByText('value: "#10b981"')).toBeVisible();
    await expect(within_.getByRole("button", { name: "#10b981" })).toHaveAttribute("aria-pressed", "true");

    // The area: the arrow keys change saturation and brightness, and a screen reader hears both.
    const area = within_.getByRole("slider", { name: "Saturation and brightness" });
    area.focus();
    const before = Number(area.getAttribute("aria-valuenow"));
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(Number(area.getAttribute("aria-valuenow"))).toBe(before - 2);
    await expect(area).toHaveAttribute("aria-valuetext", expect.stringMatching(/^Saturation \d+%, brightness \d+%$/));

    // The hue: Home is red, and ArrowRight raises it on a right-to-left page too, where the panel stays left to right.
    const hue = within_.getByRole("slider", { name: "Hue" });
    hue.focus();
    await userEvent.keyboard("{Home}");
    await expect(hue).toHaveValue("0");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(hue).toHaveValue("2");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(hue).toHaveValue("1");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

/** Swatches that are the same colour written differently ("#10B981", "#10b981") are offered once. */
export const RepeatedSwatches: Story = {
  tags: ["!autodocs"],
  args: { swatches: ["#10B981", "#10b981", "#3b82f6", "#3B82F6"] },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Brand colour: #6d28d9" }));
    const panel = await findOpenPopup("dialog", { name: "Choose a colour" });
    const swatches = within(panel).getAllByRole("button");
    await expect(swatches.map((swatch) => swatch.getAttribute("aria-label"))).toEqual(["#10b981", "#3b82f6"]);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};
