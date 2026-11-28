import { useState, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { SwitchField, type SwitchFieldProps } from "@/design-system";
import { keyboardFocus } from "../../keyboard";

/** What a story sets: the field's props, with `checked` as the state it starts in. The story holds the state. */
type Args = Omit<SwitchFieldProps, "checked"> & { checked?: boolean };

// The field is controlled: each story keeps `checked` in React state. No form library is involved; bound to
// react-hook-form it is FormSwitchField.
const meta = {
  title: "Patterns/Form fields/SwitchField",
  component: SwitchField as ComponentType<Args>,
  render: function Render({ checked: initial = true, onCheckedChange, ...args }: Args) {
    const [checked, setChecked] = useState(initial);
    return (
      <SwitchField
        {...args}
        checked={checked}
        onCheckedChange={(next) => {
          setChecked(next);
          onCheckedChange(next);
        }}
      />
    );
  },
  args: { label: "Email notifications", onCheckedChange: fn() },
  decorators: [
    (Story) => (
      <div className="max-w-90">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** `hideLabel`: the switch alone, for a layout that draws the label itself; the label stays its accessible name. */
export const LabelHidden: Story = {
  args: { hideLabel: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

/** `invalid` marks the switch invalid for assistive technology; a switch shows no message, so say why beside it. */
export const Invalid: Story = {
  args: { label: "Accept marketing emails", invalid: true, checked: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("switch", { name: "Accept marketing emails" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  },
};

/** Tab moves to the switch and Space or Enter toggles it; a click on the label toggles it too. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="switch"]'),
};

/** The switch starts on. A click turns it off and Space turns it back on; each change reaches `onCheckedChange`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const toggle = canvas.getByRole("switch", { name: "Email notifications" });
    await expect(toggle).toBeChecked();
    await userEvent.click(toggle);
    await expect(toggle).not.toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(false);
    await userEvent.keyboard(" ");
    await expect(toggle).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(true);
  },
};
