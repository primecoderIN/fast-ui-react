import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormFileUploadField, type FormFileUploadFieldProps } from "@/design-system/forms";
import { keyboardFocus } from "../../keyboard";

interface Values {
  value: File[];
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormFileUploadFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own and prints the stored names under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormFileUploadField",
  component: FormFileUploadField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: [] } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormFileUploadField {...args} control={control} name="value" />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value.map((file) => file.name))}</code>
      </div>
    );
  },
  args: {
    label: "Attachments",
    multiple: true,
    labels: { drop: "Drag files here or", browse: "Browse files", remove: (name: string) => `Remove ${name}` },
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
      <div className="max-w-120">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithHint: Story = { args: { hint: "PDF or images.", required: true } };

/**
 * The message is an alert, and with the hint it describes the drop area and the Browse button, which is what takes
 * the focus; the label and the border turn red.
 */
export const Invalid: Story = {
  args: { required: true, hint: "PDF or images.", error: "Attach at least one file" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Attach at least one file");
    await expect(canvas.getByRole("group", { name: /Attachments/ })).toHaveAccessibleDescription(
      /Attach at least one file/,
    );
    const browse = canvas.getByRole("button", { name: "Browse files" });
    await expect(browse).toHaveAccessibleDescription(/Attach at least one file/);
    await expect(browse).toHaveAccessibleDescription(/PDF or images\./);
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Keyboard: Story = { ...keyboardFocus("button") };

/** The stored value is an array of `File`s. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, canvasElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]');
    if (!input) throw new Error("No file input");
    await fireEvent.change(input, { target: { files: [new File(["hello"], "notes.txt", { type: "text/plain" })] } });
    await expect(canvas.getByText('value: ["notes.txt"]')).toBeVisible();
  },
};
