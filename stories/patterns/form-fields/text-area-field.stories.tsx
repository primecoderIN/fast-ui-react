import { useState, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { TextAreaField, type TextAreaFieldProps } from "@/design-system";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

/** What a story sets: the field's props, with `value` as the text it starts with. The story holds the value. */
type Args = Omit<TextAreaFieldProps, "value"> & { value?: string };

// The field is controlled: each story keeps the value in React state. No form library is involved; bound to
// react-hook-form it is FormTextAreaField.
const meta = {
  title: "Patterns/Form fields/TextAreaField",
  component: TextAreaField as ComponentType<Args>,
  render: function Render({ value: initial = "", onValueChange, ...args }: Args) {
    const [value, setValue] = useState(initial);
    return (
      <TextAreaField
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          onValueChange(next);
        }}
      />
    );
  },
  args: { label: "Notes", placeholder: "Anything the team should know…", rows: 4, onValueChange: fn() },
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

/** `errorMessage` is the text area's description and an alert. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Notes are required" },
  play: async ({ canvas, canvasElement }) => {
    await expectFieldError(canvasElement, canvas.getByRole("textbox", { name: "Notes" }), "Notes are required", {
      required: true,
    });
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: "Ship before the review." },
};

/** The label, hint and error message are tied to the text area, so a screen reader reads them with it. */
export const Keyboard: Story = {
  ...keyboardFocus("textarea"),
};

/** Enter starts a new line, and each change reaches `onValueChange` with the whole text. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const notes = canvas.getByRole("textbox", { name: "Notes" });
    await userEvent.type(notes, "Line one{Enter}Line two");
    await expect(notes).toHaveValue("Line one\nLine two");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("Line one\nLine two");
  },
};
