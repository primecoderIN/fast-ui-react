import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormColorField, type FormColorFieldProps } from "@/design-system/forms";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

interface Values {
  value: string;
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormColorFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own and prints the stored value under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormColorField",
  component: FormColorField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: "#6d28d9" } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormColorField {...args} control={control} name="value" />
        <code className="text-caption text-fg-secondary">value: "{value}"</code>
      </div>
    );
  },
  args: {
    label: "Brand colour",
    swatches: ["#ef4444", "#10b981", "#3b82f6", "#6d28d9"],
    labels: {
      choose: "Choose a colour",
      area: "Saturation and brightness",
      areaValue: (saturation: number, brightness: number) =>
        `Saturation ${String(saturation)}%, brightness ${String(brightness)}%`,
      hue: "Hue",
      hex: "Hex colour",
    },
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
      <div className="max-w-60 pb-95">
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
  args: { required: true, hint: "Used for buttons and links.", error: "Pick a colour" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Pick a colour");
    await expect(canvas.getByRole("button", { name: /Brand colour/ })).toHaveAccessibleDescription(/Pick a colour/);
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Keyboard: Story = { ...keyboardFocus("button") };

/** A swatch in the open panel sets the stored colour. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Brand colour/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose a colour" });
    await userEvent.click(within(panel).getByRole("button", { name: "#10b981" }));
    await expect(canvas.getByText('value: "#10b981"')).toBeVisible();
  },
};
