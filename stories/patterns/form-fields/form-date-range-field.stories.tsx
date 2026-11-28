import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor, within } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormDateRangeField, type FormDateRangeFieldProps } from "@/design-system/forms";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

/** The name of a day's button, "Saturday 24 October 2026", found whole so that 5 is not 25. */
const dayOf = (day: number, month = "October") => new RegExp(`^[A-Za-z]+ ${String(day)} ${month} 2026$`);

interface Values {
  value: { start: string; end: string };
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormDateRangeFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own and prints the stored value under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormDateRangeField",
  component: FormDateRangeField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({
      defaultValues: { value: { start: "2026-10-05", end: "2026-10-12" } },
    });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormDateRangeField {...args} control={control} name="value" />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  args: { label: "Stay" },
  argTypes: {
    error: {
      control: "text",
      description: "Story only: a validation message, set on the field as react-hook-form sets it.",
    },
  },
  parameters: { controls: { exclude: ["control", "name"] } },
  decorators: [
    (Story) => (
      <div className="max-w-90 pb-95">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithHint: Story = { args: { hint: "Check-in and check-out.", required: true } };

/** The message is the button's description and an alert; the label and the box turn red. */
export const Invalid: Story = {
  args: { required: true, hint: "Check-in and check-out.", error: "Pick both days" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Pick both days");
    await expect(canvas.getByRole("button", { name: /Stay/ })).toHaveAccessibleDescription(/Pick both days/);
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Keyboard: Story = { ...keyboardFocus("button") };

/** Picking two days in the open calendar stores them as `{ start, end }`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Stay/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose dates" });
    await userEvent.click(within(panel).getByRole("button", { name: dayOf(20) }));
    await userEvent.click(within(panel).getByRole("button", { name: dayOf(25) }));
    await expect(canvas.getByText('value: {"start":"2026-10-20","end":"2026-10-25"}')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};
