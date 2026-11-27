import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { NumberField } from "@/design-system";
import { keyboardFocus } from "../keyboard";

// Controlled: the story keeps the number and prints it under the box.
const meta = {
  title: "Patterns/NumberField",
  component: NumberField,
  args: {
    value: 2,
    onValueChange: fn(),
    "aria-label": "Quantity",
    labels: { increment: "Increase quantity", decrement: "Decrease quantity" },
  },
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState(initial);
    return (
      <div className="flex flex-col gap-3">
        <NumberField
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
      <div className="max-w-60">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NumberField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** `min` and `max` bound the number; a typed number outside them snaps back on leaving, and the end button dims. */
export const Bounded: Story = { args: { min: 0, max: 10, value: 10 } };

/** `format` writes the number the way the user reads it. */
export const Currency: Story = {
  args: { value: 1234.5, step: 0.5, format: { style: "currency", currency: "USD" }, "aria-label": "Price" },
};

export const Empty: Story = { args: { value: null, placeholder: "0" } };

export const Small: Story = { args: { size: "small" } };

export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Quantity" })).toHaveAttribute("aria-invalid", "true");
  },
};

export const Disabled: Story = { args: { disabled: true } };

/** `readOnly`: the number is shown and can be focused and copied, but neither typing, the arrow keys nor the buttons change it. */
export const ReadOnly: Story = {
  args: { readOnly: true },
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Quantity" });
    await expect(input).toHaveAttribute("readonly");
    input.focus();
    await userEvent.keyboard("{ArrowUp}");
    await userEvent.click(canvas.getByRole("button", { name: "Increase quantity" }));
    await expect(input).toHaveValue("2");
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** A negative number keeps its minus sign in front in a right-to-left language too: the number reads left to right. */
export const Negative: Story = {
  args: { value: -5, "aria-label": "Temperature change", labels: { increment: "Warmer", decrement: "Colder" } },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Temperature change" });
    await expect(input).toHaveValue("-5");
    await expect(input).toHaveAttribute("dir", "ltr");
  },
};

/** Tab moves to the input; the up and down arrow keys step it, Shift with them takes a large step, Home and End go to `min` and `max`. */
export const Keyboard: Story = { ...keyboardFocus("input") };

/** The buttons and the arrow keys step the number, typing sets it, and emptying the field reports null. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { min: 0, max: 10 },
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Quantity" });
    await userEvent.click(canvas.getByRole("button", { name: "Increase quantity" }));
    await expect(canvas.getByText("value: 3")).toBeVisible();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(3);
    await userEvent.click(canvas.getByRole("button", { name: "Decrease quantity" }));
    await expect(canvas.getByText("value: 2")).toBeVisible();

    input.focus();
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await expect(canvas.getByText("value: 4")).toBeVisible();

    await userEvent.clear(input);
    await expect(canvas.getByText("value: null")).toBeVisible();
    await userEvent.type(input, "7");
    await expect(canvas.getByText("value: 7")).toBeVisible();

    // A number past `max` snaps back to it once the input is left.
    await userEvent.clear(input);
    await userEvent.type(input, "99");
    await userEvent.tab();
    await expect(canvas.getByText("value: 10")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Increase quantity" })).toBeDisabled();
  },
};
