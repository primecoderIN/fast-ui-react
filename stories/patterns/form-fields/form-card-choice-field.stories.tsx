import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormCardChoiceField, type FormCardChoiceFieldProps } from "@/design-system/forms";
import { keyboardFocus } from "../../keyboard";

interface Values {
  plan: string;
}

type Args = Omit<FormCardChoiceFieldProps<Values>, "control" | "name"> & { error?: string };

const meta = {
  title: "Patterns/Form fields/FormCardChoiceField",
  component: FormCardChoiceField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { plan: "starter" } });
    const value = useWatch({ control, name: "plan" });
    useEffect(() => {
      if (typeof error === "string") setError("plan", { message: error });
      else clearErrors("plan");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-2">
        <FormCardChoiceField {...args} control={control} name="plan" />
        <code className="text-caption text-fg-secondary">value: {value}</code>
      </div>
    );
  },
  args: {
    label: "Plan",
    columns: 2,
    options: [
      { value: "starter", title: "Starter", description: "Up to 5 seats", badge: "$19/mo" },
      { value: "growth", title: "Growth", description: "Unlimited seats", badge: "$49/mo" },
    ],
  },
  argTypes: {
    error: { control: "text" },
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

export const Invalid: Story = {
  args: { required: true, error: "Select a billing plan" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Select a billing plan");
  },
};

export const Keyboard: Story = {
  ...keyboardFocus('[role="radio"][aria-checked="true"]'),
};

export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("radio", { name: /Growth/ }));
    await expect(canvas.getByText("value: growth")).toBeVisible();
  },
};
