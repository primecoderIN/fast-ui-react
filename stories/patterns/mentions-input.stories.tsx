import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { MentionsInput } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const PEOPLE = [
  { id: "jane", label: "Jane Doe", description: "jane@example.com" },
  { id: "jack", label: "Jack Ryan", description: "jack@example.com" },
  { id: "maria", label: "Maria Lopez", description: "maria@example.com" },
];

// Controlled: the story keeps the text and prints it under the box.
const meta = {
  title: "Patterns/MentionsInput",
  component: MentionsInput,
  args: {
    value: "",
    onValueChange: fn(),
    onMention: fn(),
    suggestions: PEOPLE,
    "aria-label": "Comment",
    placeholder: "Write a comment. Type @ to mention someone.",
  },
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState(initial);
    return (
      <div className="flex flex-col gap-3 pb-56">
        <MentionsInput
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
      <div className="max-w-110">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MentionsInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    const box = canvas.getByRole("textbox", { name: "Comment" });
    await expect(canvas.queryByRole("listbox")).not.toBeInTheDocument();
    await expect(box).toHaveAttribute("aria-autocomplete", "list");
  },
};

export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Comment" })).toHaveAttribute("aria-invalid", "true");
  },
};

export const Disabled: Story = { args: { disabled: true, value: "Thanks @Jane Doe" } };

export const Keyboard: Story = { ...keyboardFocus("textarea") };

/** Typing "@" and a few letters lists the people who match; the arrow keys and Enter choose, and the name is written into the text. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const box = canvas.getByRole("textbox", { name: "Comment" });
    await userEvent.type(box, "Ask @ja");
    await expect(canvas.getByRole("listbox")).toBeVisible();
    await expect(box).toHaveAttribute("aria-activedescendant");
    const options = canvas.getAllByRole("option");
    await expect(options).toHaveLength(2);
    await expect(options[0]).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("option", { name: /Jack Ryan/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText('value: "Ask @Jack Ryan "')).toBeVisible();
    await expect(args.onMention).toHaveBeenCalledWith(PEOPLE[1]);
    await expect(canvas.queryByRole("listbox")).not.toBeInTheDocument();
    // The text goes on from where the name ends.
    await userEvent.keyboard("to look");
    await expect(canvas.getByText('value: "Ask @Jack Ryan to look"')).toBeVisible();
  },
};

/** A click chooses too, Escape closes the list, and an address is not a mention. */
export const PointerAndEscapeInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const box = canvas.getByRole("textbox", { name: "Comment" });
    await userEvent.type(box, "@mar");
    await userEvent.click(canvas.getByRole("option", { name: /Maria Lopez/ }));
    await expect(canvas.getByText('value: "@Maria Lopez "')).toBeVisible();

    await userEvent.clear(box);
    await userEvent.type(box, "@j");
    await expect(canvas.getByRole("listbox")).toBeVisible();
    await expect(box).toHaveAttribute("aria-activedescendant");
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("listbox")).not.toBeInTheDocument();

    await userEvent.clear(box);
    await userEvent.type(box, "mail me@ja");
    await expect(canvas.queryByRole("listbox")).not.toBeInTheDocument();
  },
};

/** Leaving the text area closes the list; coming back to the mention shows it again. */
export const BlurInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const box = canvas.getByRole("textbox", { name: "Comment" });
    await userEvent.type(box, "Ask @ja");
    await expect(canvas.getByRole("listbox", { name: "Comment" })).toBeVisible();
    // A click elsewhere on the page (Tab would choose the suggestion).
    await userEvent.click(canvas.getByText(/^value:/));
    await expect(box).not.toHaveFocus();
    await expect(canvas.queryByRole("listbox")).not.toBeInTheDocument();
    await expect(box).not.toHaveAttribute("aria-activedescendant");
    // Back in the text area, with the caret at the end of the mention.
    await userEvent.click(box);
    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("listbox")).toBeVisible();
    // A click on an option still chooses it: the press does not take the focus from the text area.
    await userEvent.click(canvas.getByRole("option", { name: /Jack Ryan/ }));
    await expect(canvas.getByText('value: "Ask @Jack Ryan "')).toBeVisible();
    await expect(box).toHaveFocus();
  },
};

/** A list closed with Escape stays closed for that mention only: the next "@" opens it again. */
export const EscapeThenNewMentionInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const box = canvas.getByRole("textbox", { name: "Comment" });
    await userEvent.type(box, "@j");
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("listbox")).not.toBeInTheDocument();
    await userEvent.keyboard("a");
    await expect(canvas.queryByRole("listbox")).not.toBeInTheDocument();
    // The mention is deleted and typed again where it was: a new one, so the list opens.
    await userEvent.keyboard("{Backspace}{Backspace}{Backspace}@j");
    await expect(canvas.getByRole("listbox")).toBeVisible();
  },
};
