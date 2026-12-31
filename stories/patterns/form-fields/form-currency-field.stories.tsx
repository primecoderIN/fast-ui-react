import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormCurrencyField, type FormCurrencyFieldProps } from "@/design-system/forms";
import { keyboardFocus } from "../../keyboard";

interface Values {
  budget: number | null;
}

type Args = Omit<FormCurrencyFieldProps<Values>, "control" | "name"> & { error?: string };

const meta = {
  title: "Patterns/Form fields/FormCurrencyField",
  component: FormCurrencyField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { budget: 500 } });
    const value = useWatch({ control, name: "budget" });
    useEffect(() => {
      if (typeof error === "string") setError("budget", { message: error });
      else clearErrors("budget");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-2">
        <FormCurrencyField {...args} control={control} name="budget" />
        <code className="text-caption text-fg-secondary">value: {value === null ? "null" : String(value)}</code>
      </div>
    );
  },
  args: {
    label: "Monthly budget",
    currency: "USD",
    locale: "en-US",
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
  args: { required: true, error: "Budget exceeds department limit" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Budget exceeds department limit");
  },
};

export const Keyboard: Story = { ...keyboardFocus("input") };

export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Monthly budget" });
    await userEvent.clear(input);
    await userEvent.type(input, "1200.5");
    await expect(canvas.getByText("value: 1200.5")).toBeVisible();
  },
};
