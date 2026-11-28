import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormTransferListField, type FormTransferListFieldProps } from "@/design-system/forms";

interface Values {
  value: string[];
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormTransferListFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own and prints the stored value under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormTransferListField",
  component: FormTransferListField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: [] } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormTransferListField {...args} control={control} name="value" />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  args: {
    label: "Permissions",
    listHeight: 140,
    items: [
      { id: "read", label: "Read" },
      { id: "write", label: "Write" },
      { id: "delete", label: "Delete" },
    ],
    labels: {
      available: "Available",
      chosen: "Selected",
      moveToChosen: "Add selected",
      moveToAvailable: "Remove selected",
      moveAllToChosen: "Add all",
      moveAllToAvailable: "Remove all",
      count: (ticked: number, total: number) => `${String(ticked)}/${String(total)}`,
    },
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
      <div className="max-w-140">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The message is the group's description and an alert; the label turns red. */
export const Invalid: Story = {
  args: { required: true, hint: "At least one.", error: "Choose at least one permission" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Choose at least one permission");
    await expect(canvas.getByRole("group", { name: /Permissions/ })).toHaveAccessibleDescription(
      /Choose at least one permission/,
    );
  },
};

/** The stored value is an array of the chosen items' `id`s. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: "Write" }));
    await userEvent.click(canvas.getByRole("button", { name: "Add selected" }));
    await expect(canvas.getByText('value: ["write"]')).toBeVisible();
  },
};
