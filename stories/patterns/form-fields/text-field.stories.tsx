import { useState, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { TextField, type TextFieldProps } from "@/design-system";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

/** What a story sets: the field's props, with `value` as the text it starts with. The story holds the value. */
type Args = Omit<TextFieldProps, "value"> & { value?: string };

// The field is controlled: each story keeps the value in React state and prints it under the field, as an app
// that holds its own form state would. No form library is involved; bound to react-hook-form it is FormTextField.
const meta = {
  title: "Patterns/Form fields/TextField",
  component: TextField as ComponentType<Args>,
  render: function Render({ value: initial = "", onValueChange, ...args }: Args) {
    const [value, setValue] = useState(initial);
    return (
      <div className="flex flex-col gap-3">
        <TextField
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
        />
        <code className="text-caption text-fg-secondary">value: "{value}"</code>
      </div>
    );
  },
  args: { label: "Project name", placeholder: "e.g. Website redesign", onValueChange: fn() },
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
  args: { hint: "Shown to everyone on the team.", required: true },
};

/** `errorMessage` is the input's description and an alert; the label and the box turn red. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Project name is required" },
  play: async ({ canvas, canvasElement }) => {
    await expectFieldError(
      canvasElement,
      canvas.getByRole("textbox", { name: "Project name" }),
      "Project name is required",
      {
        required: true,
      },
    );
  },
};

/**
 * `successMessage` shows in green, with a check, as the input's description; the app decides when it applies. It
 * sits in a polite live region that is there before it is, so a screen reader announces it when it appears.
 */
export const WithSuccess: Story = {
  args: { label: "Username", value: "jane.doe", successMessage: "This username is available" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Username" })).toHaveAccessibleDescription(
      "This username is available",
    );
    await expect(canvas.getByRole("status")).toHaveTextContent("This username is available");
  },
};

/** The live region for a confirmation is there, empty, while there is none, so the confirmation is announced when it comes. */
export const SuccessRegionInteractions: Story = {
  tags: ["!autodocs"],
  args: { label: "Username" },
  render: function Render({ value: initial = "", onValueChange, ...args }: Args) {
    const [value, setValue] = useState(initial);
    return (
      <TextField
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          onValueChange(next);
        }}
        {...(value.length >= 3 ? { successMessage: "This username is available" } : {})}
      />
    );
  },
  play: async ({ canvas, userEvent }) => {
    const region = canvas.getByRole("status");
    await expect(region).toBeEmptyDOMElement();
    await userEvent.type(canvas.getByRole("textbox", { name: "Username" }), "jane");
    await expect(canvas.getByRole("status")).toBe(region);
    await expect(region).toHaveTextContent("This username is available");
    await expect(canvas.getByRole("textbox", { name: "Username" })).toHaveAccessibleDescription(
      "This username is available",
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: "Website redesign" },
};

/** `readOnly`: the text is shown on the soft grey box and can be focused and copied, but not changed. */
export const ReadOnly: Story = {
  args: { readOnly: true, value: "Website redesign" },
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Project name" });
    await expect(input).toHaveAttribute("readonly");
    await userEvent.type(input, " v2");
    await expect(input).toHaveValue("Website redesign");
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** The box shows the focus ring around the whole field. The label, hint and message are tied to the input. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Each keystroke reaches `onValueChange` with the whole text, and the field shows the value it is given. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Project name" });
    await userEvent.type(input, "Website");
    await expect(input).toHaveValue("Website");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("Website");
    await expect(canvas.getByText('value: "Website"')).toBeVisible();
  },
};

/** `acceptInput` filters keystrokes: the budget takes digits only, so a refused change never reaches the app. */
export const FilteredInputInteractions: Story = {
  tags: ["!autodocs"],
  args: { label: "Budget", placeholder: undefined, inputMode: "numeric", acceptInput: (value) => /^\d*$/.test(value) },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: "Budget" }), "12a5");
    await expect(canvas.getByText('value: "125"')).toBeVisible();
    await expect(args.onValueChange).not.toHaveBeenCalledWith("12a");
  },
};
