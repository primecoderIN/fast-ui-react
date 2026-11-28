import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormMentionsField, type FormMentionsFieldProps } from "@/design-system/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

interface Values {
  value: string;
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormMentionsFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own and prints the stored value under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormMentionsField",
  component: FormMentionsField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: "" } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3 pb-56">
        <FormMentionsField {...args} control={control} name="value" />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  args: {
    label: "Comment",
    suggestions: [
      { id: "jane", label: "Jane Doe" },
      { id: "jack", label: "Jack Ryan" },
    ],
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
      <div className="max-w-110">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The message is the text area's description and an alert; the label and the box turn red. */
export const Invalid: Story = {
  args: { required: true, hint: "Type @ to mention someone.", error: "Write a comment" },
  play: async ({ canvas, canvasElement }) => {
    await expectFieldError(canvasElement, canvas.getByRole("textbox", { name: /Comment/ }), "Write a comment", {
      required: true,
    });
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Keyboard: Story = { ...keyboardFocus("textarea") };

/**
 * Left open, so the accessibility check reads the list of suggestions: it is named by the field's label, like the
 * text area.
 */
export const OpenList: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const box = canvas.getByRole("textbox", { name: "Comment" });
    await userEvent.type(box, "Hi @j");
    await expect(canvas.getByRole("listbox", { name: "Comment" })).toBeVisible();
    await expect(box).toHaveFocus();
  },
};

/** The stored value is the text, with each mention written into it. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: "Comment" }), "Hi @jan");
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText('value: "Hi @Jane Doe "')).toBeVisible();
  },
};
