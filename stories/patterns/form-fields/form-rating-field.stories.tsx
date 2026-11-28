import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormRatingField, type FormRatingFieldProps } from "@/design-system/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

interface Values {
  value: number;
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormRatingFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own and prints the stored value under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormRatingField",
  component: FormRatingField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: 0 } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormRatingField {...args} control={control} name="value" />
        <code className="text-caption text-fg-secondary">value: {value}</code>
      </div>
    );
  },
  args: {
    label: "How was the service?",
    getValueLabel: (value: number, max: number) => `${String(value)} of ${String(max)} stars`,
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
      <div className="max-w-115">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithHint: Story = { args: { hint: "One star is the lowest.", required: true } };

/** The message is the group's description and an alert; the label turns red. `required` is announced on the group. */
export const Invalid: Story = {
  args: { required: true, error: "Rate the service" },
  play: async ({ canvas, canvasElement }) => {
    await expectFieldError(
      canvasElement,
      canvas.getByRole("radiogroup", { name: /How was the service/ }),
      "Rate the service",
      {
        required: true,
      },
    );
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Keyboard: Story = { ...keyboardFocus('input[type="radio"]') };

/** A click chooses a star and the stored value is its number. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "4 of 5 stars" }));
    await expect(canvas.getByText("value: 4")).toBeVisible();
  },
};
