import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor, within } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormCascaderField, type FormCascaderFieldProps } from "@/design-system/forms";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

interface Values {
  value: string[];
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormCascaderFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own and prints the stored value under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormCascaderField",
  component: FormCascaderField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: [] } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormCascaderField {...args} control={control} name="value" />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  args: {
    label: "Location",
    labels: { choose: "Choose a location", column: (level: number) => `Level ${String(level)}` },
    options: [
      {
        value: "europe",
        label: "Europe",
        children: [{ value: "france", label: "France", children: [{ value: "paris", label: "Paris" }] }],
      },
      {
        value: "asia",
        label: "Asia",
        children: [{ value: "japan", label: "Japan", children: [{ value: "tokyo", label: "Tokyo" }] }],
      },
    ],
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
      <div className="max-w-90 pb-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The message is the button's description and an alert; the label and the box turn red. */
export const Invalid: Story = {
  args: { required: true, hint: "Down to the city.", error: "Choose a location" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Choose a location");
    await expect(canvas.getByRole("button", { name: /Location/ })).toHaveAccessibleDescription(/Choose a location/);
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Keyboard: Story = { ...keyboardFocus("button") };

/** The stored value is the path: the `value` of each step. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Location/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose a location" });
    await userEvent.click(within(panel).getByRole("option", { name: "Asia" }));
    await userEvent.click(within(panel).getByRole("option", { name: "Japan" }));
    await userEvent.click(within(panel).getByRole("option", { name: "Tokyo" }));
    await expect(canvas.getByText('value: ["asia","japan","tokyo"]')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};
