import { useState, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { CheckboxField, type CheckboxFieldProps } from "@/design-system";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

/** What a story sets: the field's props, with `checked` as the state it starts in. The story holds the state. */
type Args = Omit<CheckboxFieldProps, "checked"> & { checked?: boolean };

// The field is controlled: each story keeps `checked` in React state. No form library is involved; bound to
// react-hook-form it is FormCheckboxField.
const meta = {
  title: "Patterns/Form fields/CheckboxField",
  component: CheckboxField as ComponentType<Args>,
  render: function Render({ checked: initial = false, onCheckedChange, ...args }: Args) {
    const [checked, setChecked] = useState(initial);
    return (
      <CheckboxField
        {...args}
        checked={checked}
        onCheckedChange={(next) => {
          setChecked(next);
          onCheckedChange(next);
        }}
      />
    );
  },
  args: { label: "Send me a daily summary", onCheckedChange: fn() },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithHint: Story = {
  args: { hint: "Sent at 08:00 to the address on your profile." },
};

/** `errorMessage` is the checkbox's description and an alert. */
export const Invalid: Story = {
  args: { label: "I accept the terms of service", errorMessage: "Accept the terms to continue" },
  play: async ({ canvas, canvasElement }) => {
    const box = canvas.getByRole("checkbox", { name: "I accept the terms of service" });
    await expectFieldError(canvasElement, box, "Accept the terms to continue");
  },
};

export const Disabled: Story = {
  args: { disabled: true, checked: true },
};

/** Tab moves to the box and Space toggles it; a click on the label toggles it too. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="checkbox"]'),
};

/** A click on the label checks the box and Space unchecks it; each change reaches `onCheckedChange`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const box = canvas.getByRole("checkbox", { name: "Send me a daily summary" });
    await userEvent.click(canvas.getByText("Send me a daily summary"));
    await expect(box).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(true);
    box.focus();
    await userEvent.keyboard(" ");
    await expect(box).not.toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(false);
  },
};
