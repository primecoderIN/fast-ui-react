import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor, within } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormAutocompleteField, type FormAutocompleteFieldProps } from "@/design-system/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

interface Values {
  value: string;
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormAutocompleteFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own and prints the stored value under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormAutocompleteField",
  component: FormAutocompleteField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: "" } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormAutocompleteField {...args} control={control} name="value" />
        <code className="text-caption text-fg-secondary">value: "{value}"</code>
      </div>
    );
  },
  args: {
    label: "City",
    placeholder: "Start typing a city",
    suggestions: ["Amsterdam", "Berlin", "Dublin", "Lisbon", "London"],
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

export const Playground: Story = {};

/** The message is the input's description and an alert; the label and the box turn red. */
export const Invalid: Story = {
  args: { required: true, error: "Enter a city" },
  play: async ({ canvas, canvasElement }) => {
    await expectFieldError(canvasElement, canvas.getByRole("combobox", { name: "City" }), "Enter a city", {
      required: true,
    });
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Keyboard: Story = { ...keyboardFocus("input") };

/** The stored value is the text: a typed one, or the suggestion that was chosen. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("combobox", { name: "City" });
    await userEvent.type(input, "lo");
    const list = await findOpenPopup("listbox");
    // Only London contains "lo".
    await waitFor(() => expect(within(list).getAllByRole("option")).toHaveLength(1));
    await userEvent.click(within(list).getByRole("option", { name: "London" }));
    await expect(canvas.getByText('value: "London"')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());

    await userEvent.clear(input);
    await userEvent.type(input, "Gotham");
    await expect(canvas.getByText('value: "Gotham"')).toBeVisible();
  },
};
