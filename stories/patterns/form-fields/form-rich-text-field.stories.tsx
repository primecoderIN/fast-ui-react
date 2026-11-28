import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/design-system";
import { FormRichTextField, type FormRichTextFieldProps } from "@/design-system/editor-forms";
import { keyboardFocus } from "../../keyboard";

interface Values {
  value: string;
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormRichTextFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own and prints the stored HTML under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormRichTextField",
  component: FormRichTextField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: "" } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormRichTextField {...args} control={control} name="value" />
        <code className="text-caption break-all text-fg-secondary">html: {JSON.stringify(value)}</code>
      </div>
    );
  },
  args: {
    label: "Notes",
    minHeight: 100,
    labels: {
      toolbar: "Text formatting",
      bold: "Bold",
      italic: "Italic",
      heading: "Heading",
      bulletList: "Bulleted list",
      orderedList: "Numbered list",
      link: "Link",
      undo: "Undo",
      redo: "Redo",
      linkUrl: "Link address",
      linkApply: "Apply",
      linkRemove: "Remove link",
      linkCancel: "Cancel",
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
      <div className="max-w-140">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The message is the writing area's description and an alert; the label and the box turn red. */
export const Invalid: Story = {
  args: { required: true, hint: "Anything the team should know.", error: "Write a note" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Write a note");
    const box = await canvas.findByRole("textbox", { name: /Notes/ });
    await waitFor(() => expect(box).toHaveAccessibleDescription(/Write a note/));
    await expect(box).toHaveAttribute("aria-invalid", "true");
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Keyboard: Story = { ...keyboardFocus("button") };

const onSubmit = fn().mockName("submit");

/**
 * In the app's form, the link field is not a form of its own: Enter in it sets the link and does not submit the
 * app's form, and a relative address is accepted.
 */
export const InFormInteractions: Story = {
  tags: ["!autodocs"],
  render: function Render({ error: _error, ...args }: Args) {
    const { control } = useForm<Values>({ defaultValues: { value: "<p>Read the docs</p>" } });
    const value = useWatch({ control, name: "value" });
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <FormRichTextField {...args} control={control} name="value" />
        <Button type="submit" className="self-start">
          Save
        </Button>
        <code className="text-caption break-all text-fg-secondary">html: {JSON.stringify(value)}</code>
      </form>
    );
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    onSubmit.mockClear();
    const box = await canvas.findByRole("textbox", { name: /Notes/ });
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));
    await expect(canvasElement.querySelectorAll("form")).toHaveLength(1);
    await userEvent.click(box);
    await userEvent.keyboard("{Control>}a{/Control}");
    await userEvent.click(canvas.getByRole("button", { name: "Link" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "Link address" }), "/docs{Enter}");
    await waitFor(() =>
      expect(
        canvas.getByText('html: "<p><a rel=\\"noopener noreferrer nofollow\\" href=\\"/docs\\">Read the docs</a></p>"'),
      ).toBeVisible(),
    );
    await expect(onSubmit).not.toHaveBeenCalled();

    // The Apply button does not submit the app's form either.
    await userEvent.click(canvas.getByRole("button", { name: "Link" }));
    await userEvent.clear(canvas.getByRole("textbox", { name: "Link address" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "Link address" }), "/guide");
    await userEvent.click(canvas.getByRole("button", { name: "Apply" }));
    await waitFor(() => expect(canvas.getByText(/href=\\"\/guide\\"/)).toBeVisible());
    await expect(onSubmit).not.toHaveBeenCalled();
  },
};

/** The stored value is the HTML. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const box = await canvas.findByRole("textbox", { name: /Notes/ });
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));
    await userEvent.click(box);
    await userEvent.keyboard("Ship it");
    await waitFor(() => expect(canvas.getByText('html: "<p>Ship it</p>"')).toBeVisible(), { timeout: 4000 });
  },
};
