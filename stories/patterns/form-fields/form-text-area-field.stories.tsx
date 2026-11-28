import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useForm } from "react-hook-form";
import { FormTextAreaField, type FormTextAreaFieldProps } from "@/design-system/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

interface Values {
  value: string;
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormTextAreaFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own. `error` stands in for a failed
// validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormTextAreaField",
  component: FormTextAreaField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: "" } });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return <FormTextAreaField {...args} control={control} name="value" />;
  },
  args: { label: "Notes", placeholder: "Anything the team should know…", rows: 4 },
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

export const WithHint: Story = {
  args: { hint: "Up to 500 characters.", maxLength: 500 },
};

/** The message is the text area's description and an alert. */
export const Invalid: Story = {
  args: { required: true, error: "Notes are required" },
  play: async ({ canvas, canvasElement }) => {
    await expectFieldError(canvasElement, canvas.getByRole("textbox", { name: "Notes" }), "Notes are required", {
      required: true,
    });
  },
};

/** `resize` sets which way the corner drags; vertical is the default. */
export const NoResize: Story = {
  args: { resize: "none" },
};

export const Disabled: Story = {
  args: { disabled: true },
};

/** The label, hint and error message are tied to the text area, so a screen reader reads them with it. */
export const Keyboard: Story = {
  ...keyboardFocus("textarea"),
};

/** Enter starts a new line in the text instead of submitting it. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const notes = canvas.getByLabelText("Notes");
    await userEvent.type(notes, "Line one{Enter}Line two");
    await expect(notes).toHaveValue("Line one\nLine two");
  },
};
