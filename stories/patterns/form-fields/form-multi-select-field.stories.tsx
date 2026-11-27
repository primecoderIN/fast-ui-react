import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { within } from "storybook/test";
import { FormMultiSelectField, type FormMultiSelectFieldProps } from "@/design-system/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

interface Values {
  value: string[];
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormMultiSelectFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own and prints the stored value under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormMultiSelectField",
  component: FormMultiSelectField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: [] } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormMultiSelectField {...args} control={control} name="value" />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  args: {
    label: "Teams",
    placeholder: "Choose teams",
    labels: { noMatches: "No team matches", remove: (label: string) => `Remove ${label}` },
    options: [
      { value: "design", label: "Design" },
      { value: "engineering", label: "Engineering" },
      { value: "support", label: "Support" },
    ],
  },
  argTypes: {
    error: { control: "text", description: "Story only: a validation message, set on the field as react-hook-form sets it." },
  },
  parameters: { controls: { exclude: ["control", "name"] } },
  decorators: [
    (Story) => (
      <div className="max-w-115 pb-60">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The message is the input's description and an alert; the label and the box turn red. */
export const Invalid: Story = {
  args: { required: true, error: "Choose at least one team" },
  play: async ({ canvas, canvasElement }) => {
    await expectFieldError(canvasElement, canvas.getByRole("combobox", { name: "Teams" }), "Choose at least one team", {
      required: true,
    });
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Keyboard: Story = { ...keyboardFocus("input") };

/** The stored value is an array of the chosen options' `value`s; a chip's button removes one. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Teams" }));
    const list = await findOpenPopup("listbox");
    await expect(list).toHaveAccessibleName("Teams");
    await userEvent.click(within(list).getByRole("option", { name: "Engineering" }));
    await userEvent.click(within(list).getByRole("option", { name: "Support" }));
    await expect(canvas.getByText('value: ["engineering","support"]')).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove Engineering" }));
    await expect(canvas.getByText('value: ["support"]')).toBeVisible();
  },
};
