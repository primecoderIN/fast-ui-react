import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { TagsInput } from "@/design-system";
import { keyboardFocus } from "../keyboard";

// Controlled: the story keeps the tags and prints them under the box.
const meta = {
  title: "Patterns/TagsInput",
  component: TagsInput,
  args: {
    value: [],
    onValueChange: fn(),
    "aria-label": "Keywords",
    placeholder: "Type a keyword and press Enter",
    labels: { remove: (tag: string) => `Remove ${tag}` },
  },
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState<readonly string[]>(initial);
    return (
      <div className="flex flex-col gap-3">
        <TagsInput
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
        />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  decorators: [
    (Story) => (
      <div className="max-w-90">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TagsInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithTags: Story = { args: { value: ["design", "tokens", "accessibility"] } };

/** `isValidTag` keeps out what is not a tag: the text stays in the input for the person to fix. */
export const Validated: Story = {
  args: { placeholder: "Type an email address", isValidTag: (tag: string) => /^[^@\s]+@[^@\s]+$/.test(tag) },
};

/** `maxTags` stops adding past the limit. */
export const Limited: Story = { args: { maxTags: 3, value: ["one", "two"] } };

export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Keywords" })).toHaveAttribute("aria-invalid", "true");
  },
};

export const Disabled: Story = { args: { disabled: true, value: ["design"] } };

/** Tab moves to the input. Enter or a comma ends a tag, and Backspace in the empty input removes the last one. */
export const Keyboard: Story = { ...keyboardFocus("input") };

/** Enter and the comma add tags, a duplicate is ignored, Backspace and a tag's button remove, and leaving keeps the text as a tag. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Keywords" });
    await userEvent.type(input, "alpha{Enter}beta,");
    await expect(canvas.getByText('value: ["alpha","beta"]')).toBeVisible();
    await expect(input).toHaveValue("");

    await userEvent.type(input, "alpha,gamma{Enter}");
    await expect(canvas.getByText('value: ["alpha","beta","gamma"]')).toBeVisible();

    await userEvent.keyboard("{Backspace}");
    await expect(canvas.getByText('value: ["alpha","beta"]')).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Remove alpha" }));
    await expect(canvas.getByText('value: ["beta"]')).toBeVisible();

    await userEvent.type(input, "delta");
    await userEvent.tab();
    await expect(canvas.getByText('value: ["beta","delta"]')).toBeVisible();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["beta", "delta"]);
  },
};

/** Pasting text with separators adds a tag for each part. */
export const PasteInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("textbox", { name: "Keywords" }));
    await userEvent.paste("red, green ,blue");
    await expect(canvas.getByText('value: ["red","green"]')).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Keywords" })).toHaveValue("blue");
  },
};

/** A tag that is not valid stays in the input instead of being added. */
export const ValidationInteractions: Story = {
  ...Validated,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Keywords" });
    await userEvent.type(input, "not-an-email{Enter}");
    await expect(canvas.getByText("value: []")).toBeVisible();
    await expect(input).toHaveValue("not-an-email");
    await userEvent.clear(input);
    await userEvent.type(input, "jane@example.com{Enter}");
    await expect(canvas.getByText('value: ["jane@example.com"]')).toBeVisible();
  },
};

/** The Enter that confirms an input method's characters (Japanese, Chinese, Korean) does not end the tag; the next Enter does. */
export const CompositionInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("textbox", { name: "Keywords" });
    await userEvent.type(input, "東京");
    // The Enter an input method sends while it composes. A test browser has no input method, so the story sends it.
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true, cancelable: true }),
    );
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await expect(input).toHaveValue("東京");
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["東京"]);
    await expect(input).toHaveValue("");
  },
};
