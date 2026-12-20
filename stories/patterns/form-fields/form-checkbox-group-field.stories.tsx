import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormCheckboxGroupField, type FormCheckboxGroupFieldProps } from "@/design-system/forms";
import { keyboardFocus } from "../../keyboard";

interface Values {
  channels: string[];
}

type Args = Omit<FormCheckboxGroupFieldProps<Values>, "control" | "name"> & { error?: string };

const meta = {
  title: "Patterns/Form fields/FormCheckboxGroupField",
  component: FormCheckboxGroupField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { channels: ["email"] } });
    const value = useWatch({ control, name: "channels" });
    useEffect(() => {
      if (typeof error === "string") setError("channels", { message: error });
      else clearErrors("channels");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-2">
        <FormCheckboxGroupField {...args} control={control} name="channels" />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  args: {
    label: "Notifications",
    options: [
      { value: "email", label: "Email" },
      { value: "sms", label: "SMS" },
      { value: "push", label: "Push" },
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
  args: { required: true, error: "Choose at least one channel" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Choose at least one channel");
    const group = canvas.getByRole("group", { name: /Notifications/ });
    await expect(group).toBeVisible();
  },
};

export const Keyboard: Story = {
  ...keyboardFocus('[role="checkbox"]'),
};

export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: "SMS" }));
    await expect(canvas.getByText('value: ["email","sms"]')).toBeVisible();
  },
};
