import type { ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { useForm } from "react-hook-form";
import { FormSwitchField, type FormSwitchFieldProps } from "@/design-system/forms";
import { keyboardFocus } from "../../keyboard";

interface Values {
  value: boolean;
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormSwitchFieldProps<Values>, "control" | "name">;

// Every story binds the switch to a react-hook-form form of its own.
const meta = {
  title: "Patterns/Form fields/FormSwitchField",
  component: FormSwitchField as ComponentType<Args>,
  render: function Render(args: Args) {
    const { control } = useForm<Values>({ defaultValues: { value: true } });
    return <FormSwitchField {...args} control={control} name="value" />;
  },
  args: { label: "Email notifications", hideLabel: false, disabled: false, onCheckedChange: fn() },
  parameters: { controls: { exclude: ["control", "name"] } },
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

/** A settings row: the label at the start, the switch at the far end. It mirrors in right-to-left. */
export const Playground: Story = {};

/** `hideLabel`: the switch alone, for a layout that draws the label itself; the label stays its accessible name. */
export const LabelHidden: Story = {
  args: { hideLabel: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab moves to the switch and Space or Enter toggles it; a click on the label toggles it too. */
export const Keyboard: Story = {
  ...keyboardFocus("[role=\"switch\"]"),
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
