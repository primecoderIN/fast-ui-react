import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormNumberField, type FormNumberFieldProps } from "@/design-system/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

interface Values {
  value: number | null;
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormNumberFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own and prints the stored value under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormNumberField",
  component: FormNumberField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: 2 } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormNumberField {...args} control={control} name="value" />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  args: {
    label: "Quantity",
    labels: { increment: "Increase quantity", decrement: "Decrease quantity" },
    min: 0,
    max: 10,
  },
  argTypes: {
    error: {
      control: "text",
      description: "Story only: a validation message, set on the field as react-hook-form sets it.",
    },
  },
  parameters: { controls: { exclude: ["control", "name"] } },
  decorators: [
    (Story) => (
      <div className="max-w-60">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithHint: Story = { args: { hint: "Between 0 and 10.", required: true } };

/** The message is the input's description and an alert; the label and the box turn red. */
export const Invalid: Story = {
  args: { required: true, error: "Enter a quantity" },
  play: async ({ canvas, canvasElement }) => {
    await expectFieldError(canvasElement, canvas.getByRole("textbox", { name: "Quantity" }), "Enter a quantity", {
      required: true,
    });
  },
};

export const Horizontal: Story = { args: { orientation: "horizontal" } };

export const Disabled: Story = { args: { disabled: true } };

export const Keyboard: Story = { ...keyboardFocus("input") };

/** The buttons step the number and the stored value follows; an emptied field stores null. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Increase quantity" }));
    await expect(canvas.getByText("value: 3")).toBeVisible();
    await userEvent.clear(canvas.getByRole("textbox", { name: "Quantity" }));
    await expect(canvas.getByText("value: null")).toBeVisible();
  },
};
