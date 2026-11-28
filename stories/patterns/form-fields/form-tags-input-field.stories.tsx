import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormTagsInputField, type FormTagsInputFieldProps } from "@/design-system/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

interface Values {
  value: string[];
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormTagsInputFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own and prints the stored value under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormTagsInputField",
  component: FormTagsInputField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: [] } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormTagsInputField {...args} control={control} name="value" />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  args: {
    label: "Keywords",
    placeholder: "Type a keyword and press Enter",
    labels: { remove: (tag: string) => `Remove ${tag}` },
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

export const WithHint: Story = { args: { hint: "Press Enter or type a comma after each one." } };

/** The message is the input's description and an alert; the label and the box turn red. */
export const Invalid: Story = {
  args: { required: true, hint: "At least one.", error: "Add at least one keyword" },
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole("textbox", { name: "Keywords" });
    await expectFieldError(canvasElement, input, "Add at least one keyword", { required: true });
    // The hint is described too, after the message.
    await expect(input).toHaveAccessibleDescription("Add at least one keyword At least one.");
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Keyboard: Story = { ...keyboardFocus("input") };

/** The stored value is an array of the tags, in order. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Keywords" });
    await userEvent.type(input, "tokens{Enter}radius,");
    await expect(canvas.getByText('value: ["tokens","radius"]')).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove tokens" }));
    await expect(canvas.getByText('value: ["radius"]')).toBeVisible();
  },
};
