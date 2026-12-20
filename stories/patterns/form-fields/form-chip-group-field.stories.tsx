import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormChipGroupField, type FormChipGroupFieldProps } from "@/design-system/forms";
import { keyboardFocus } from "../../keyboard";

interface Values {
  tags: string[];
}

type Args = Omit<FormChipGroupFieldProps<Values>, "control" | "name"> & { error?: string };

const meta = {
  title: "Patterns/Form fields/FormChipGroupField",
  component: FormChipGroupField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { tags: ["design"] } });
    const value = useWatch({ control, name: "tags" });
    useEffect(() => {
      if (typeof error === "string") setError("tags", { message: error });
      else clearErrors("tags");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-2">
        <FormChipGroupField {...args} control={control} name="tags" />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  args: {
    label: "Topics",
    multiple: true,
    items: [
      { value: "design", label: "Design" },
      { value: "engineering", label: "Engineering" },
      { value: "product", label: "Product" },
    ],
  },
  argTypes: {
    error: { control: "text" },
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

export const Playground: Story = {};

export const Invalid: Story = {
  args: { required: true, error: "Pick at least one topic" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Pick at least one topic");
  },
};

export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Product" }));
    await expect(canvas.getByText('value: ["design","product"]')).toBeVisible();
  },
};
