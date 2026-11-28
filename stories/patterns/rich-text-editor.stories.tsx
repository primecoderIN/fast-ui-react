import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import { RichTextEditor } from "@/design-system/editor";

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
  decorators: [
    (Story) => (
      <div className="max-w-140">
        <Story />
      </div>
    ),
  ],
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

/** A disabled editor says so: the writing area is `aria-disabled` and cannot be written in, and the toolbar is off. */
export const Disabled: Story = {
  args: { disabled: true, value: "<p>Read only for now.</p>" },
  play: async ({ canvas }) => {
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(box).toHaveAttribute("aria-disabled", "true"));
    await expect(box).toHaveAttribute("contenteditable", "false");
    await expect(canvas.getByRole("button", { name: "Bold" })).toHaveAttribute("aria-disabled", "true");
  },
};

/** Ctrl, or Cmd on a Mac. TipTap reads the platform the same way for its `Mod-` shortcuts. */
const modKey = () => (/Mac|iP(hone|[oa]d)/.test(navigator.platform) ? "Meta" : "Control");

/**
 * Tab reaches the toolbar (one stop), then the writing area. Ctrl or Cmd+K there opens the link field; Enter in it
 * sets the link and brings the cursor back to the text.
 */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  args: { value: "<p>Read the docs</p>" },
  play: async ({ canvas, userEvent, args }) => {
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Bold" })).toHaveFocus();
    await userEvent.tab();
    await expect(box).toHaveFocus();

    const mod = modKey();
    await userEvent.keyboard(`{${mod}>}a{/${mod}}`);
    await userEvent.keyboard(`{${mod}>}k{/${mod}}`);
    const field = canvas.getByRole("textbox", { name: "Link address" });
    await expect(field).toHaveFocus();
    await expect(canvas.getByRole("group", { name: "Link" })).toContainElement(field);
    await userEvent.type(field, "/docs{Enter}");
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith(
        '<p><a rel="noopener noreferrer nofollow" href="/docs">Read the docs</a></p>',
      ),
    );
    await expect(canvas.queryByRole("textbox", { name: "Link address" })).not.toBeInTheDocument();
    // TipTap's focus command defers view.focus() into requestAnimationFrame.
    await waitFor(() => expect(box).toHaveFocus());
  },
};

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
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith(
        expect.stringContaining("<ul><li><p><strong>Hello</strong></p></li></ul>"),
      ),
    );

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
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith(expect.stringContaining('href="https://example.com"')),
    );
    await expect(canvas.queryByRole("textbox", { name: "Link address" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Link" })).toHaveAttribute("aria-pressed", "true");
  },
};

/** An address that could run script is refused: the field stays open, marked invalid, until it is corrected. */
export const RefusedLinkInteractions: Story = {
  tags: ["!autodocs"],
  args: { value: "<p>Read the docs</p>" },
  play: async ({ canvas, userEvent, args }) => {
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));
    await userEvent.click(box);
    await userEvent.keyboard("{Control>}a{/Control}");
    await userEvent.click(canvas.getByRole("button", { name: "Link" }));
    const field = canvas.getByRole("textbox", { name: "Link address" });
    await userEvent.type(field, "javascript:alert(1)");
    await userEvent.click(canvas.getByRole("button", { name: "Apply" }));
    await expect(field).toBeInTheDocument();
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(args.onValueChange).not.toHaveBeenCalledWith(expect.stringContaining("<a"));

    await userEvent.clear(field);
    await expect(field).not.toHaveAttribute("aria-invalid");
    await userEvent.type(field, "https://example.com{Enter}");
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith(expect.stringContaining('href="https://example.com"')),
    );
    await expect(canvas.queryByRole("textbox", { name: "Link address" })).not.toBeInTheDocument();
  },
};

/**
 * A link in a given or pasted value keeps only its address: its class, target and title are dropped, and `rel` is
 * always the editor's own.
 */
export const LinkAttributes: Story = {
  args: { value: '<p><a class="x" target="_blank" title="Example" rel="opener" href="https://e.com">Example</a></p>' },
  play: async ({ canvas, userEvent, args }) => {
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));
    const link = box.querySelector("a");
    await expect(link).toHaveAttribute("href", "https://e.com");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer nofollow");
    await expect(link).not.toHaveAttribute("class");
    await expect(link).not.toHaveAttribute("target");
    await expect(link).not.toHaveAttribute("title");
    // The value written back holds the same (an edit, italic here, makes the editor write it).
    await userEvent.click(box);
    const mod = modKey();
    await userEvent.keyboard(`{${mod}>}a{/${mod}}{${mod}>}i{/${mod}}`);
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith(
        expect.stringContaining('<a rel="noopener noreferrer nofollow" href="https://e.com">'),
      ),
    );
    await expect(args.onValueChange).toHaveBeenLastCalledWith(expect.not.stringMatching(/class=|target=|title=/));
  },
};

/** Quotes, code, rules, strikethrough and underline are not in the editor: a value that has them keeps only the text. */
export const OnlyToolbarElements: Story = {
  args: {
    value:
      "<blockquote><p>Quoted</p></blockquote><pre><code>code()</code></pre><hr><p><s>gone</s> <u>under</u> <code>x</code></p>",
  },
  play: async ({ canvas, userEvent, args }) => {
    const box = await canvas.findByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(box).toHaveAttribute("contenteditable", "true"));
    await expect(box.querySelector("blockquote, pre, code, hr, s, u")).toBeNull();
    // The value written back holds the text without those elements (an edit, italic here, makes the editor write it).
    await userEvent.click(box);
    const mod = modKey();
    await userEvent.keyboard(`{${mod}>}a{/${mod}}{${mod}>}i{/${mod}}`);
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith(expect.stringMatching(/Quoted.*code\(\).*gone.*under.*x/)),
    );
    await expect(args.onValueChange).toHaveBeenLastCalledWith(
      expect.not.stringMatching(/<(blockquote|pre|code|hr|s|u)[\s>/]/),
    );
  },
};
