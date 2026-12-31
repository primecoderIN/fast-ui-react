import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { CurrencyField } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Patterns/CurrencyField",
  component: CurrencyField,
  args: {
    label: "Invoice total",
    value: 1250.5,
    onValueChange: () => {},
    currency: "USD",
    locale: "en-US",
  },
  render: function Render(args) {
    const [value, setValue] = useState<number | null>(args.value);
    return (
      <div className="flex max-w-95 flex-col gap-2">
        <CurrencyField {...args} value={value} onValueChange={setValue} />
        <code className="text-caption text-fg-secondary">value: {value === null ? "null" : String(value)}</code>
      </div>
    );
  },
} satisfies Meta<typeof CurrencyField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Displays formatted USD on blur and raw editable digits on focus. */
export const Playground: Story = {};

/** German locale formatting and comma-decimal editing (`EUR`). */
export const EuroLocale: Story = {
  args: {
    label: "Rechnungsbetrag",
    currency: "EUR",
    locale: "de-DE",
    value: 2499.95,
  },
};

/** Invalid state with an error message. */
export const Invalid: Story = {
  args: {
    value: 0,
    errorMessage: "Amount must be greater than $0.00",
  },
};

/** Keyboard focus ring on the currency input. */
export const Keyboard: Story = { ...keyboardFocus("input") };

/** Focus switches to editable digits, typing updates numeric state, blur clamps and formats. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: {
    value: null,
    min: 10,
    max: 5000,
    placeholder: "0.00",
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Invoice total" });
    await userEvent.click(input);
    await userEvent.type(input, "2450.75");
    await expect(canvas.getByText("value: 2450.75")).toBeVisible();
    await userEvent.tab();
    await expect(input).toHaveValue("2,450.75");
  },
};
