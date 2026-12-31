import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormPasswordField, type FormPasswordFieldProps } from "@/design-system/forms";
import { keyboardFocus } from "../../keyboard";

interface Values {
  password: string;
}

type Args = Omit<FormPasswordFieldProps<Values>, "control" | "name"> & { error?: string };

const meta = {
  title: "Patterns/Form fields/FormPasswordField",
  component: FormPasswordField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { password: "" } });
    const value = useWatch({ control, name: "password" });
    useEffect(() => {
      if (typeof error === "string") setError("password", { message: error });
      else clearErrors("password");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-2">
        <FormPasswordField {...args} control={control} name="password" />
        <code className="text-caption text-fg-secondary">length: {value.length}</code>
      </div>
    );
  },
  args: {
    label: "Account password",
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
  args: { required: true, error: "Choose a stronger password" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Choose a stronger password");
  },
};

export const Keyboard: Story = { ...keyboardFocus("input") };

export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText("Account password");
    await userEvent.type(input, "Secure#99");
    await expect(canvas.getByText("length: 9")).toBeVisible();
    await expect(canvas.getByText("Strong")).toBeVisible();
  },
};
