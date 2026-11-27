import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Field } from "@base-ui/react/field";
import { Hash } from "lucide-react";
import { FieldFrame, fieldControl, fieldInput } from "@/design-system";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

const meta = {
  title: "Patterns/Form fields/FieldFrame",
  component: FieldFrame,
  args: {
    name: "inviteCode",
    label: "Invite code",
    hint: "From your invitation email.",
    required: true,
    invalid: false,
    touched: false,
    dirty: false,
    size: "medium",
    orientation: "vertical",
    children: null,
  },
  // A control of its own inside the frame: Base UI's Field.Control in the shared field box.
  render: (args) => (
    <FieldFrame {...args}>
      <div className={fieldControl({ size: args.size ?? "medium" })} data-invalid={args.invalid || undefined}>
        <Hash className="size-4 text-fg-tertiary" />
        <Field.Control className={fieldInput} placeholder="e.g. ABC-123" />
      </div>
    </FieldFrame>
  ),
  decorators: [
    (Story) => (
      <div className="max-w-115">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FieldFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The shell every form field is built from: label, control, message and hint. Use it, with
 * `fieldControl` and `fieldInput`, for a field whose control is your own, such as a picker that opens a
 * panel; Base UI's Field labels and describes the control for assistive technology.
 */
export const Playground: Story = {};

/** `errorMessage` with `invalid`: the label and the box turn red and the message is announced. */
export const Invalid: Story = {
  args: { invalid: true, touched: true, errorMessage: "This code has expired" },
  play: async ({ canvas, canvasElement }) => {
    const control = canvas.getByRole("textbox", { name: "Invite code" });
    await expectFieldError(canvasElement, control, "This code has expired");
    await expect(control).toHaveAccessibleDescription(/From your invitation email/);
  },
};

/** `successMessage`: a confirmation in green, shown while there is no error. */
export const Success: Story = {
  args: { successMessage: "Code accepted" },
};

/**
 * The label in a 260px column beside a 183px control, for a long form. (For a control that
 * is a button opening a popup, pass `triggerLabel`, so that the label does not click it.)
 */
export const Horizontal: Story = {
  args: { orientation: "horizontal" },
};

/** The frame shows the focus ring around the whole box. The label, hint and message are tied to the control through Base UI's Field, so a screen reader reads them with it. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};
