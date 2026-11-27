import { useState, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { PhoneField, type PhoneCountry, type PhoneFieldProps } from "@/design-system";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

/** What a story sets: the field's props, with `value` as the number it starts with. The story holds the value. */
type Args = Omit<PhoneFieldProps, "value"> & { value?: string };

const COUNTRIES: readonly PhoneCountry[] = [
  { code: "US", dialCode: "+1", label: "United States", searchText: "usa america" },
  { code: "CA", dialCode: "+1", label: "Canada" },
  { code: "GB", dialCode: "+44", label: "United Kingdom", searchText: "uk britain" },
  { code: "DE", dialCode: "+49", label: "Germany", searchText: "deutschland" },
];

// The field is controlled: each story keeps the number (E.164) in React state and prints it under the field. No
// form library is involved; bound to react-hook-form it is FormPhoneField.
const meta = {
  title: "Patterns/Form fields/PhoneField",
  component: PhoneField as ComponentType<Args>,
  render: function Render({ value: initial = "", onValueChange, ...args }: Args) {
    const [value, setValue] = useState(initial);
    return (
      <div className="flex flex-col gap-3">
        <PhoneField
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
  args: {
    label: "Phone",
    countries: COUNTRIES,
    defaultDialCode: "+1",
    labels: { countryCode: "Country calling code", noMatches: "No country matches" },
    placeholder: "2025550123",
    onValueChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="max-w-115 pb-60">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The value is the number in E.164: the calling code and the digits, e.g. "+12025550123". */
export const Playground: Story = {
  args: { value: "+12025550123" },
};

/** `errorMessage` is the number's description and an alert. */
export const Invalid: Story = {
  args: { required: true, errorMessage: "Enter a phone number" },
  play: async ({ canvas, canvasElement }) => {
    await expectFieldError(canvasElement, canvas.getByRole("textbox", { name: "Phone" }), "Enter a phone number", {
      required: true,
    });
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: "+442071234567" },
};

/** Tab reaches the calling code first, then the number. */
export const Keyboard: Story = {
  ...keyboardFocus('input[aria-labelledby]'),
};

/** Typed digits join the calling code; letters are dropped. Picking another country changes the code. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const number = canvas.getByRole("textbox", { name: "Phone" });
    await userEvent.type(number, "20a2555");
    await expect(number).toHaveValue("202555");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("+1202555");

    await userEvent.click(canvas.getByRole("combobox", { name: "Country calling code" }));
    const list = await findOpenPopup("listbox");
    await userEvent.click(within(list).getByRole("option", { name: "+44 United Kingdom" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("+44202555");
    await expect(canvas.getByText('value: "+44202555"')).toBeVisible();
  },
};

/** Clearing the digits of a number that came with its code keeps that code: the next digits join it, not `defaultDialCode`. */
export const ClearKeepsCodeInteractions: Story = {
  tags: ["!autodocs"],
  args: { value: "+442071234567" },
  play: async ({ canvas, userEvent, args }) => {
    const number = canvas.getByRole("textbox", { name: "Phone" });
    const code = canvas.getByRole("combobox", { name: "Country calling code" });
    await userEvent.clear(number);
    await expect(args.onValueChange).toHaveBeenLastCalledWith("");
    await expect(code).toHaveValue("+44");
    await userEvent.type(number, "7700900123");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("+447700900123");
  },
};

/** A number pasted with its calling code replaces the code and the digits; digits pasted alone join the code shown. */
export const PasteInteractions: Story = {
  tags: ["!autodocs"],
  args: { value: "+1202" },
  play: async ({ canvas, userEvent, args }) => {
    const number = canvas.getByRole("textbox", { name: "Phone" });
    const code = canvas.getByRole("combobox", { name: "Country calling code" });
    await userEvent.click(number);
    await userEvent.paste("+44 7700 900123");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("+447700900123");
    await expect(code).toHaveValue("+44");
    await expect(number).toHaveValue("7700900123");

    await userEvent.clear(number);
    await userEvent.paste("030 1234 5678");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("+4403012345678");
  },
};
