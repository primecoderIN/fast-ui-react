import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { SearchInput } from "@/design-system";

const meta = {
  title: "Patterns/SearchInput",
  component: SearchInput,
  args: {
    value: "",
    onValueChange: fn(),
    placeholder: "Search projects",
    "aria-label": "Search projects",
    clearLabel: "Clear search",
    size: "medium",
    disabled: false,
  },
  // Controlled: the story keeps the text. The caller debounces the search itself.
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState(initial);
    return (
      <SearchInput
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          onValueChange(next);
        }}
      />
    );
  },
  decorators: [
    (Story) => (
      <div className="max-w-90">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SearchInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The box every field uses, with a magnifier, and a clear button once there is text. */
export const Playground: Story = {};

export const WithText: Story = {
  args: { value: "invoice" },
};

export const Disabled: Story = {
  args: { value: "invoice", disabled: true },
};

/**
 * Typing reaches `onValueChange` as each key is pressed. The clear button appears with the text, empties it, and
 * leaves focus in the field.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("searchbox", { name: "Search projects" });
    await expect(canvas.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
    await userEvent.type(input, "web");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("web");
    await userEvent.click(canvas.getByRole("button", { name: "Clear search" }));
    await expect(input).toHaveValue("");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("");
    await expect(input).toHaveFocus();
    await expect(canvas.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
  },
};
