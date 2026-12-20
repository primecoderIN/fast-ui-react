import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormMaskedField, type FormMaskedFieldProps } from "@/design-system/forms";
import { keyboardFocus } from "../../keyboard";

interface Values {
  code: string;
}

type Args = Omit<FormMaskedFieldProps<Values>, "control" | "name"> & { error?: string };

const meta = {
  title: "Patterns/Form fields/FormMaskedField",
  component: FormMaskedField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { code: "" } });
    const value = useWatch({ control, name: "code" });
    useEffect(() => {
      if (typeof error === "string") setError("code", { message: error });
      else clearErrors("code");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-2">
        <FormMaskedField {...args} control={control} name="code" />
        <code className="text-caption text-fg-secondary">value: {value || "(empty)"}</code>
      </div>
    );
  },
  args: {
    label: "Postal code",
    mask: "99999-9999",
  },
  argTypes: {
    error: { control: "text" },
  },
  parameters: { controls: { exclude: ["control", "name"] } },
  decorators: [
    (Story) => (
      <div className="max-w-95">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Invalid: Story = {
  args: { required: true, error: "Enter a valid postal code" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Enter a valid postal code");
  },
};

export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Postal code" });
    await userEvent.type(input, "941071234");
    await expect(canvas.getByText("value: 94107-1234")).toBeVisible();
  },
};
