import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormTimeInputField, type FormTimeInputFieldProps } from "@/design-system/forms";
import { keyboardFocus } from "../../keyboard";

interface Values {
  time: string;
}

type Args = Omit<FormTimeInputFieldProps<Values>, "control" | "name"> & { error?: string };

const meta = {
  title: "Patterns/Form fields/FormTimeInputField",
  component: FormTimeInputField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { time: "09:30" } });
    const value = useWatch({ control, name: "time" });
    useEffect(() => {
      if (typeof error === "string") setError("time", { message: error });
      else clearErrors("time");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-2">
        <FormTimeInputField {...args} control={control} name="time" />
        <code className="text-caption text-fg-secondary">value: {value || "(empty)"}</code>
      </div>
    );
  },
  args: {
    label: "Start time",
    clearable: true,
  },
  argTypes: {
    error: { control: "text" },
  },
  parameters: { controls: { exclude: ["control", "name"] } },
  decorators: [
    (Story) => (
      <div className="max-w-75 pb-65">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Invalid: Story = {
  args: { required: true, error: "Choose a start time" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Choose a start time");
  },
};

export const Keyboard: Story = {
  ...keyboardFocus('[role="spinbutton"]'),
};

export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const hour = canvas.getByRole("spinbutton", { name: "Hour" });
    hour.focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(canvas.getByText("value: 10:30")).toBeVisible();
  },
};
