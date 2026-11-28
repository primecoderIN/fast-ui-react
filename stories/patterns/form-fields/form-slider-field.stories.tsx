import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormSliderField, type FormSliderFieldProps } from "@/design-system/forms";
import { keyboardFocus } from "../../keyboard";

interface Values {
  value: number | number[];
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormSliderFieldProps<Values>, "control" | "name"> & { error?: string; initial?: number | number[] };

// Every story binds the field to a react-hook-form form of its own and prints the stored value under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormSliderField",
  component: FormSliderField as ComponentType<Args>,
  render: function Render({ error, initial = 40, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: initial } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormSliderField {...args} control={control} name="value" />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  args: { label: "Volume" },
  argTypes: {
    error: {
      control: "text",
      description: "Story only: a validation message, set on the field as react-hook-form sets it.",
    },
    initial: { control: "object", description: "Story only: the value the form starts with; an array makes a range." },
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

export const WithHint: Story = { args: { hint: "From 0 to 100." } };

/** A form value that is an array makes a range; `thumbLabels` names each thumb. */
export const Range: Story = {
  args: { label: "Price", initial: [20, 60], thumbLabels: ["Minimum price", "Maximum price"] },
};

/** The message is the thumb's description and an alert, and the thumb is invalid. */
export const Invalid: Story = {
  args: { hint: "From 0 to 100.", error: "Volume is too loud" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Volume is too loud");
    const thumb = canvas.getByRole("slider", { name: "Volume" });
    await expect(thumb).toHaveAccessibleDescription("Volume is too loud From 0 to 100.");
    await expect(thumb).toHaveAttribute("aria-invalid", "true");
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Keyboard: Story = { ...keyboardFocus('input[type="range"]') };

/** The arrow keys move the thumb and the stored value follows. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const thumb = canvas.getByRole("slider", { name: "Volume" });
    thumb.focus();
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
    await expect(canvas.getByText("value: 43")).toBeVisible();
    await userEvent.keyboard("{Home}");
    await expect(canvas.getByText("value: 0")).toBeVisible();
  },
};
