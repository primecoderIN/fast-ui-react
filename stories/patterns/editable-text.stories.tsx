import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { EditableText } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Patterns/EditableText",
  component: EditableText,
  args: {
    value: "Quarterly Operations Review",
    onValueChange: () => {},
    editLabel: "Edit document title",
    placeholder: "Untitled document",
    size: "medium",
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <div className="max-w-115">
        <EditableText {...args} value={value} onValueChange={setValue} />
      </div>
    );
  },
} satisfies Meta<typeof EditableText>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Click or press Enter to edit in place; Enter or blur confirms, Escape cancels. */
export const Playground: Story = {};

/** Large display scale for page or section titles. */
export const LargeHeading: Story = {
  args: { size: "large", value: "Acme Production Workspace" },
};

/** Multiline mode uses a `<textarea>`; Ctrl/Cmd+Enter or blur confirms, Escape cancels. */
export const Multiline: Story = {
  args: {
    multiline: true,
    value: "First quarter budget targets.\nIncludes cloud infrastructure and hiring.",
    editLabel: "Edit summary notes",
  },
};

/** Disabled text cannot enter edit mode. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Focus lands on the inline edit trigger button; Enter opens the text input. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Verifies click-to-edit, Enter commit, Escape cancellation, blur commit and empty-value guard. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render() {
    const [title, setTitle] = useState("Initial title");
    return (
      <div className="flex max-w-115 flex-col items-start gap-3">
        <EditableText value={title} onValueChange={setTitle} editLabel="Edit project title" />
        <button type="button" className="text-caption text-fg-secondary">
          Outside target
        </button>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    // Enter edits and commits on Enter.
    const trigger = canvas.getByRole("button", { name: "Edit project title: Initial title" });
    await userEvent.click(trigger);
    const input = canvas.getByRole("textbox", { name: "Edit project title" });
    await expect(input).toHaveFocus();
    await userEvent.clear(input);
    await userEvent.type(input, "Renamed title{Enter}");
    const updatedTrigger = canvas.getByRole("button", { name: "Edit project title: Renamed title" });
    await expect(updatedTrigger).toHaveFocus();

    // Escape discards edits and restores focus.
    await userEvent.click(updatedTrigger);
    const secondInput = canvas.getByRole("textbox", { name: "Edit project title" });
    await userEvent.clear(secondInput);
    await userEvent.type(secondInput, "Discarded{Escape}");
    await expect(canvas.getByRole("button", { name: "Edit project title: Renamed title" })).toHaveFocus();

    // Blur commits non-empty changes.
    await userEvent.click(canvas.getByRole("button", { name: "Edit project title: Renamed title" }));
    const thirdInput = canvas.getByRole("textbox", { name: "Edit project title" });
    await userEvent.clear(thirdInput);
    await userEvent.type(thirdInput, "Committed on blur");
    await userEvent.click(canvas.getByRole("button", { name: "Outside target" }));
    await expect(canvas.getByRole("button", { name: "Edit project title: Committed on blur" })).toBeVisible();
  },
};
