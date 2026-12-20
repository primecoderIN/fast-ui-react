import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormDateInputField, type FormDateInputFieldProps } from "@/design-system/forms";
import { keyboardFocus } from "../../keyboard";

interface Values {
  date: string;
}

type Args = Omit<FormDateInputFieldProps<Values>, "control" | "name"> & { error?: string };

const meta = {
  title: "Patterns/Form fields/FormDateInputField",
  component: FormDateInputField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { date: "2026-10-24" } });
    const value = useWatch({ control, name: "date" });
    useEffect(() => {
      if (typeof error === "string") setError("date", { message: error });
      else clearErrors("date");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-2">
        <FormDateInputField {...args} control={control} name="date" />
        <code className="text-caption text-fg-secondary">value: {value || "(empty)"}</code>
      </div>
    );
  },
  args: {
    label: "Invoice date",
    clearable: true,
  },
  argTypes: {
    error: { control: "text" },
  },
  parameters: { controls: { exclude: ["control", "name"] } },
  decorators: [
    (Story) => (
      <div className="max-w-75 pb-85">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Invalid: Story = {
  args: { required: true, error: "Enter a valid invoice date" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Enter a valid invoice date");
  },
};

export const Keyboard: Story = {
  ...keyboardFocus('[role="spinbutton"]'),
};

export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const day = canvas.getByRole("spinbutton", { name: "Day" });
    day.focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(canvas.getByText("value: 2026-10-25")).toBeVisible();
  },
};
