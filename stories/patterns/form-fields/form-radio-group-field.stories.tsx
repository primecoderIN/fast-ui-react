import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm } from "react-hook-form";
import { FormRadioGroupField, type FormRadioGroupFieldProps } from "@/design-system/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

interface Values {
  value: string;
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormRadioGroupFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own. `error` stands in for a failed
// validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormRadioGroupField",
  component: FormRadioGroupField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: "standard" } });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return <FormRadioGroupField {...args} control={control} name="value" />;
  },
  args: {
    label: "Delivery",
    options: [
      { value: "standard", label: "Standard (3–5 days)" },
      { value: "express", label: "Express (1–2 days)" },
      { value: "next-day", label: "Next day" },
      { value: "pickup", label: "Pick up in store", disabled: true },
    ],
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
      <div className="max-w-115">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The field value is the chosen option's `value` string. The arrow keys move between options. */
export const Playground: Story = {};

/** `layout="horizontal"` puts the options in a row. */
export const InARow: Story = {
  args: {
    label: "Billing",
    layout: "horizontal",
    options: [
      { value: "standard", label: "Monthly" },
      { value: "yearly", label: "Yearly" },
    ],
  },
};

/** The message is the group's description and an alert; the group is named by its legend. */
export const Invalid: Story = {
  args: { required: true, error: "Choose a delivery option" },
  play: async ({ canvas, canvasElement }) => {
    const group = canvas.getByRole("radiogroup", { name: "Delivery" });
    await expectFieldError(canvasElement, group, "Choose a delivery option", { required: true });
  },
};

/** `disabled`: every option is greyed out and none can be chosen or focused. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, userEvent }) => {
    const express = canvas.getByRole("radio", { name: "Express (1–2 days)" });
    await expect(express).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(express);
    await expect(express).not.toBeChecked();
    await expect(canvas.getByRole("radio", { name: "Standard (3–5 days)" })).toBeChecked();
  },
};

/** `orientation="horizontal"` puts the label in the column beside the options, for a long form. */
export const Horizontal: Story = {
  args: { orientation: "horizontal" },
};

/** Tab moves into the group at the chosen option, and the arrow keys move and choose at once, skipping a disabled option. The label is the group's legend. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="radio"][aria-checked="true"]'),
};

/** A click chooses an option and the arrow keys move the choice. A disabled option is marked and cannot be chosen. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const nextDay = canvas.getByRole("radio", { name: "Next day" });
    await userEvent.click(nextDay);
    await expect(nextDay).toBeChecked();
    await userEvent.keyboard("{ArrowUp}");
    await expect(canvas.getByRole("radio", { name: "Express (1–2 days)" })).toBeChecked();

    const pickup = canvas.getByRole("radio", { name: "Pick up in store" });
    await expect(pickup).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(pickup);
    await expect(pickup).not.toBeChecked();
  },
};
