import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import { RichTextEditor } from "@/design-system/editor";
import { keyboardFocus } from "../keyboard";

const labels = {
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
};

// Controlled: the story keeps the HTML and prints it under the editor.
const meta = {
  title: "Patterns/RichTextEditor",
  component: RichTextEditor,
  args: { value: "", onValueChange: fn(), labels, "aria-label": "Notes", minHeight: 120 },
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState(initial);
    return (
      <div className="flex flex-col gap-3">
        <RichTextEditor
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
        />
        <code className="text-caption break-all text-fg-secondary">html: {JSON.stringify(value)}</code>
      </div>
    );
  },
  decorators: [(Story) => <div className="max-w-140"><Story /></div>],
} satisfies Meta<typeof RichTextEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A toolbar over a writing area, which is a multi-line text box to a screen reader. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await expect(box).toHaveAttribute("aria-multiline", "true");
    await expect(canvas.getByRole("toolbar", { name: "Text formatting" })).toBeVisible();
  },
};

export const WithContent: Story = {
  args: { value: "<h2>Plan</h2><p>Ship <strong>before</strong> the review.</p><ul><li>Tests</li><li>Docs</li></ul>" },
  play: async ({ canvas }) => {
    await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(canvas.getByRole("heading", { level: 2, name: "Plan" })).toBeVisible());
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
  },
};

export const Invalid: Story = {
  args: { invalid: true, required: true },
  play: async ({ canvas }) => {
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(box).toHaveAttribute("aria-invalid", "true"));
    await expect(box).toHaveAttribute("aria-required", "true");
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: "<p>Read only for now.</p>" },
  play: async ({ canvas }) => {
    await canvas.findByRole("textbox", { name: "Notes" });
    await expect(canvas.getByRole("button", { name: "Bold" })).toHaveAttribute("aria-disabled", "true");
  },
};

/** Tab reaches the toolbar (one stop), then the writing area. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** Typing writes paragraphs; the toolbar formats the selection; the value is the HTML. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    // The writing area exists before it can be typed in: wait until it is editable.
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));
    await userEvent.click(box);
    await userEvent.keyboard("Hello");
    await waitFor(() => expect(args.onValueChange).toHaveBeenLastCalledWith("<p>Hello</p>"));

    await userEvent.keyboard("{Control>}a{/Control}");
    await userEvent.click(canvas.getByRole("button", { name: "Bold" }));
    await waitFor(() => expect(args.onValueChange).toHaveBeenLastCalledWith("<p><strong>Hello</strong></p>"));
    await expect(canvas.getByRole("button", { name: "Bold" })).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(canvas.getByRole("button", { name: "Bulleted list" }));
    // TipTap keeps an empty paragraph after a list, so there is always somewhere to carry on writing.
    await waitFor(() => expect(args.onValueChange).toHaveBeenLastCalledWith(expect.stringContaining("<ul><li><p><strong>Hello</strong></p></li></ul>")));

    await userEvent.click(canvas.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(args.onValueChange).toHaveBeenLastCalledWith("<p><strong>Hello</strong></p>"));
  },
};

/** The link button opens an address field; Apply sets the link, and the toolbar's link button then shows it is on. */
export const LinkInteractions: Story = {
  tags: ["!autodocs"],
  args: { value: "<p>Read the docs</p>" },
  play: async ({ canvas, userEvent, args }) => {
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));
    await userEvent.click(box);
    await userEvent.keyboard("{Control>}a{/Control}");
    await userEvent.click(canvas.getByRole("button", { name: "Link" }));
    const field = canvas.getByRole("textbox", { name: "Link address" });
    await expect(field).toHaveFocus();
    await userEvent.type(field, "https://example.com");
    await userEvent.click(canvas.getByRole("button", { name: "Apply" }));
    await waitFor(() => expect(args.onValueChange).toHaveBeenLastCalledWith(expect.stringContaining('href="https://example.com"')));
    await expect(canvas.queryByRole("textbox", { name: "Link address" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Link" })).toHaveAttribute("aria-pressed", "true");
  },
};
