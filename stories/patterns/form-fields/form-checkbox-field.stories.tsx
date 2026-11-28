import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import { useForm } from "react-hook-form";
import { Button } from "@/design-system";
import { FormCheckboxField, type FormCheckboxFieldProps } from "@/design-system/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

interface Values {
  value: boolean;
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormCheckboxFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own. `error` stands in for a failed
// validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormCheckboxField",
  component: FormCheckboxField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: false } });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return <FormCheckboxField {...args} control={control} name="value" />;
  },
  args: { label: "Send me a daily summary", size: "medium", onCheckedChange: fn() },
  argTypes: {
    error: {
      control: "text",
      description: "Story only: a validation message, set on the field as react-hook-form sets it.",
    },
  },
  parameters: { controls: { exclude: ["control", "name"] } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Bound to a boolean field. The whole label is clickable. */
export const Playground: Story = {};

export const WithHint: Story = {
  args: { hint: "Sent at 08:00 to the address on your profile." },
};

/** The message is the checkbox's description and an alert. */
export const Invalid: Story = {
  args: { label: "I accept the terms of service", error: "Accept the terms to continue" },
  play: async ({ canvas, canvasElement }) => {
    const box = canvas.getByRole("checkbox", { name: "I accept the terms of service" });
    await expectFieldError(canvasElement, box, "Accept the terms to continue");
  },
};

/**
 * `rules` validates without a schema. Here `{ required: "Accept the terms to continue" }`: submitting with the box
 * clear shows the message, and ticking the box clears it.
 */
export const RequiredRule: Story = {
  args: { label: "I accept the terms of service", rules: { required: "Accept the terms to continue" } },
  render: function Render(args: Args) {
    const { control, handleSubmit } = useForm<Values>({ defaultValues: { value: false } });
    return (
      <form
        noValidate
        className="flex flex-col items-start gap-3"
        onSubmit={(event) => {
          void handleSubmit(() => undefined)(event);
        }}
      >
        <FormCheckboxField {...args} control={control} name="value" />
        <Button type="submit" variant="primary">
          Continue
        </Button>
      </form>
    );
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const box = canvas.getByRole("checkbox", { name: "I accept the terms of service" });
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expectFieldError(canvasElement, box, "Accept the terms to continue");
    await userEvent.click(box);
    await waitFor(() => expect(canvas.queryByRole("alert")).not.toBeInTheDocument());
    await expect(box).not.toHaveAttribute("aria-invalid");
  },
};

/** Large is a 20px box; the default is 17px. */
export const Large: Story = {
  args: { size: "large" },
};

export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab moves to the box and Space toggles it; a click on the label toggles it too. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="checkbox"]'),
};

/** A click on the label checks the box and Space unchecks it; each change reaches `onCheckedChange`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const box = canvas.getByRole("checkbox", { name: "Send me a daily summary" });
    await userEvent.click(canvas.getByText("Send me a daily summary"));
    await expect(box).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(true);
    box.focus();
    await userEvent.keyboard(" ");
    await expect(box).not.toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(false);
  },
};
