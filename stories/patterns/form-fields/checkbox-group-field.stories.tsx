import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { CheckboxGroupField, type CheckboxOption } from "@/design-system";
import { keyboardFocus } from "../../keyboard";

const CHANNELS: readonly CheckboxOption[] = [
  { value: "email", label: "Email alerts", description: "Invoices, receipts and security notices." },
  { value: "sms", label: "SMS alerts", description: "Urgent payout updates only." },
  { value: "webhook", label: "Webhook events" },
  { value: "fax", label: "Fax", disabled: true },
];

const meta = {
  title: "Patterns/Form fields/CheckboxGroupField",
  component: CheckboxGroupField,
  args: {
    label: "Notifications",
    options: CHANNELS,
    value: ["email"],
    onValueChange: () => {},
  },
  render: function Render(args) {
    const [value, setValue] = useState<string[]>([...args.value]);
    return (
      <div className="max-w-115">
        <CheckboxGroupField {...args} value={value} onValueChange={setValue} />
      </div>
    );
  },
} satisfies Meta<typeof CheckboxGroupField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Controlled checkbox group storing an array of checked option `value`s. */
export const Playground: Story = {};

/** Horizontal wrapping row of options. */
export const InARow: Story = {
  args: {
    label: "Days",
    layout: "horizontal",
    options: [
      { value: "mon", label: "Mon" },
      { value: "tue", label: "Tue" },
      { value: "wed", label: "Wed" },
      { value: "thu", label: "Thu" },
      { value: "fri", label: "Fri" },
    ],
    value: ["mon", "wed"],
  },
};

/** Validation message and invalid styling. */
export const Invalid: Story = {
  args: {
    required: true,
    value: [],
    errorMessage: "Select at least one notification channel",
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Select at least one notification channel");
    const group = canvas.getByRole("group", { name: /Notifications/ });
    await expect(group).toBeVisible();
  },
};

/** Disables all checkboxes in the group. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Tab moves between checkboxes; Space toggles the focused box. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="checkbox"]'),
};

/** Verifies toggling options updates the array and skips disabled options. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const email = canvas.getByRole("checkbox", { name: /Email alerts/ });
    const sms = canvas.getByRole("checkbox", { name: /SMS alerts/ });
    const fax = canvas.getByRole("checkbox", { name: /Fax/ });

    await expect(email).toBeChecked();
    await expect(sms).not.toBeChecked();
    await userEvent.click(sms);
    await expect(sms).toBeChecked();

    await expect(fax).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(fax);
    await expect(fax).not.toBeChecked();
  },
};
