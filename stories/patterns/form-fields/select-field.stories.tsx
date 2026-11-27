import { useState, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { SelectField, type SelectFieldProps } from "@/design-system";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

/** What a story sets: the field's props, with `value` as the option it starts with. The story holds the value. */
type Args = Omit<SelectFieldProps, "value"> & { value?: string };

// The field is controlled: each story keeps the value in React state and prints it under the field. No form
// library is involved; bound to react-hook-form it is FormSelectField.
const meta = {
  title: "Patterns/Form fields/SelectField",
  component: SelectField as ComponentType<Args>,
  render: function Render({ value: initial = "", onValueChange, ...args }: Args) {
    const [value, setValue] = useState(initial);
    return (
      <div className="flex flex-col gap-3">
        <SelectField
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
    label: "Priority",
    placeholder: "Choose a priority",
    options: [
      { value: "low", label: "Low" },
      { value: "medium", label: "Medium" },
      { value: "high", label: "High" },
      { value: "urgent", label: "Urgent", disabled: true },
    ],
    onValueChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="max-w-115 pb-50">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** `value` is the chosen option's `value` string; an empty string shows the placeholder. */
export const Playground: Story = {};

/** `errorMessage` is the select's description and an alert. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Choose a priority" },
  play: async ({ canvas, canvasElement }) => {
    await expectFieldError(canvasElement, canvas.getByRole("combobox", { name: "Priority" }), "Choose a priority", {
      required: true,
    });
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: "medium" },
};

/** Enter, Space or the arrow keys open the list; the arrow keys move, Enter chooses, Escape closes it. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="combobox"]'),
};

/** Choosing an option shows its label and reports its `value`; a disabled option is marked and not chosen. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const select = canvas.getByRole("combobox", { name: "Priority" });
    await userEvent.click(select);
    const listbox = await findOpenPopup("listbox");
    await expect(within(listbox).getByRole("option", { name: "Urgent" })).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(within(listbox).getByRole("option", { name: "High" }));
    await expect(select).toHaveTextContent("High");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("high");
    await expect(canvas.getByText('value: "high"')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  },
};
