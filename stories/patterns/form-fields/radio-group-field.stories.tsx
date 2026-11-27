import { useState, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { RadioGroupField, type RadioGroupFieldProps } from "@/design-system";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

/** What a story sets: the field's props, with `value` as the option it starts with. The story holds the value. */
type Args = Omit<RadioGroupFieldProps, "value"> & { value?: string };

// The field is controlled: each story keeps the value in React state and prints it under the group. No form
// library is involved; bound to react-hook-form it is FormRadioGroupField.
const meta = {
  title: "Patterns/Form fields/RadioGroupField",
  component: RadioGroupField as ComponentType<Args>,
  render: function Render({ value: initial = "", onValueChange, ...args }: Args) {
    const [value, setValue] = useState(initial);
    return (
      <div className="flex flex-col gap-3">
        <RadioGroupField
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
  args: {
    label: "Delivery",
    value: "standard",
    options: [
      { value: "standard", label: "Standard (3–5 days)" },
      { value: "express", label: "Express (1–2 days)" },
      { value: "next-day", label: "Next day" },
      { value: "pickup", label: "Pick up in store", disabled: true },
    ],
    onValueChange: fn(),
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** `layout="horizontal"` puts the options in a row. */
export const Row: Story = {
  args: { layout: "horizontal" },
};

/** `errorMessage` is the group's description and an alert. */
export const Invalid: Story = {
  args: { value: "", required: true, errorMessage: "Choose a delivery option" },
  play: async ({ canvas, canvasElement }) => {
    const group = canvas.getByRole("radiogroup", { name: "Delivery" });
    await expectFieldError(canvasElement, group, "Choose a delivery option", { required: true });
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab moves into the group at the chosen option, and the arrow keys move and choose at once. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="radio"][aria-checked="true"]'),
};

/** A click chooses an option and reports its `value`; a disabled option cannot be chosen. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const nextDay = canvas.getByRole("radio", { name: "Next day" });
    await userEvent.click(nextDay);
    await expect(nextDay).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("next-day");
    await expect(canvas.getByText('value: "next-day"')).toBeVisible();

    const pickup = canvas.getByRole("radio", { name: "Pick up in store" });
    await userEvent.click(pickup);
    await expect(pickup).not.toBeChecked();
    await expect(canvas.getByText('value: "next-day"')).toBeVisible();
  },
};
