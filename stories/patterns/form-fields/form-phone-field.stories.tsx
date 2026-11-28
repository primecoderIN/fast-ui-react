import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor, within } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormPhoneField, type FormPhoneFieldProps, type PhoneCountry } from "@/design-system/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

interface Values {
  value: string;
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormPhoneFieldProps<Values>, "control" | "name"> & { error?: string };

const COUNTRIES: readonly PhoneCountry[] = [
  { code: "US", dialCode: "+1", label: "United States", searchText: "usa america" },
  { code: "CA", dialCode: "+1", label: "Canada" },
  { code: "GB", dialCode: "+44", label: "United Kingdom", searchText: "uk britain" },
  { code: "DE", dialCode: "+49", label: "Germany", searchText: "deutschland" },
  { code: "FR", dialCode: "+33", label: "France" },
  { code: "AU", dialCode: "+61", label: "Australia" },
];

// Every story binds the field to a react-hook-form form of its own and prints the stored value under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormPhoneField",
  component: FormPhoneField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: "+12025550123" } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormPhoneField {...args} control={control} name="value" />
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
      <div className="max-w-115 pb-60">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The value is one string in E.164: the calling code and the digits, "+12025550123" (`joinPhone` and
 * `splitPhone` convert it). Type in the code box to search countries by name or by their `searchText`
 * ("usa", "uk"). The box stays left to right in a right-to-left layout.
 */
export const Playground: Story = {};

/** The message describes the number input and is an alert. */
export const Invalid: Story = {
  args: { required: true, error: "Enter a phone number" },
  play: async ({ canvas, canvasElement }) => {
    await expectFieldError(canvasElement, canvas.getByRole("textbox", { name: "Phone" }), "Enter a phone number", {
      required: true,
    });
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

/** The calling code is a searchable list: type to filter, the arrow keys move, Enter chooses. Tab then moves to the number, which takes digits only. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/**
 * Typing in the calling code searches the countries, and choosing one keeps the number. The number takes
 * digits only, and the field's value joins the two.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const code = canvas.getByLabelText("Country calling code");
    await userEvent.click(code);
    await userEvent.keyboard("germ");
    const list = within(await findOpenPopup("listbox"));
    await userEvent.click(list.getByRole("option", { name: "+49 Germany" }));
    await expect(code).toHaveValue("+49");
    await expect(canvas.getByText('value: "+492025550123"')).toBeVisible();

    const number = canvas.getByLabelText("Phone");
    await userEvent.clear(number);
    await userEvent.type(number, "30-123 456");
    await expect(number).toHaveValue("30123456");
    await expect(canvas.getByText('value: "+4930123456"')).toBeVisible();
  },
};

/**
 * The search matches a country's name, its `searchText` ("uk") and its calling code with or without the
 * plus sign, and says so when nothing matches.
 */
export const SearchInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const code = canvas.getByLabelText("Country calling code");
    await userEvent.click(code);
    await userEvent.keyboard("uk");
    const listbox = await findOpenPopup("listbox");
    await expect(listbox).toHaveAccessibleName("Country calling code");
    let list = within(listbox);
    await expect(list.getAllByRole("option")).toHaveLength(1);
    await expect(list.getByRole("option", { name: "+44 United Kingdom" })).toBeVisible();

    await userEvent.clear(code);
    await userEvent.keyboard("+4");
    list = within(await findOpenPopup("listbox"));
    await expect(list.getAllByRole("option")).toHaveLength(2);
    await userEvent.clear(code);
    await userEvent.keyboard("33");
    list = within(await findOpenPopup("listbox"));
    await expect(list.getByRole("option", { name: "+33 France" })).toBeVisible();

    await userEvent.clear(code);
    await userEvent.keyboard("zz");
    await waitFor(() => expect(screen.getByText("No country matches")).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(code).toHaveValue("+1"));
    await expect(canvas.getByText('value: "+12025550123"')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  },
};

/**
 * The stored "+12025550123" is split into the code and the number. Clearing the number stores an empty
 * string; a country chosen then is used once digits are typed, and of the countries sharing +1 the chosen
 * one stays ticked. The number stops at `maxDigits`.
 */
export const NumberInteractions: Story = {
  tags: ["!autodocs"],
  args: { maxDigits: 10 },
  play: async ({ canvas, userEvent }) => {
    const code = canvas.getByLabelText("Country calling code");
    const number = canvas.getByLabelText("Phone");
    await expect(code).toHaveValue("+1");
    await expect(number).toHaveValue("2025550123");

    await userEvent.clear(number);
    await expect(canvas.getByText('value: ""')).toBeVisible();

    await userEvent.click(code);
    await userEvent.keyboard("canada");
    await userEvent.click(within(await findOpenPopup("listbox")).getByRole("option", { name: "+1 Canada" }));
    await expect(canvas.getByText('value: ""')).toBeVisible();
    await userEvent.type(number, "41655501990000");
    await expect(number).toHaveValue("4165550199");
    await expect(canvas.getByText('value: "+14165550199"')).toBeVisible();

    await userEvent.click(code);
    await userEvent.keyboard("+1");
    const list = within(await findOpenPopup("listbox"));
    await expect(list.getByRole("option", { name: "+1 Canada" })).toHaveAttribute("aria-selected", "true");
    await expect(list.getByRole("option", { name: "+1 United States" })).toHaveAttribute("aria-selected", "false");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  },
};
