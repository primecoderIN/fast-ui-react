import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { SegmentedControl } from "@/design-system";
import { keyboardFocus, readingKeys } from "../keyboard";

const meta = {
  title: "Components/SegmentedControl",
  component: SegmentedControl,
  args: {
    items: [
      { value: "all", label: "All" },
      { value: "active", label: "Active" },
      { value: "inactive", label: "Inactive" },
    ],
    value: "all",
    onValueChange: fn(),
    "aria-label": "Filter by status",
    fill: false,
  },
  // Controlled: the story keeps the chosen value.
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState(initial);
    return (
      <SegmentedControl
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          onValueChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** `fill` stretches to the container and shares its width equally; a long label wraps. */
export const Fill: Story = {
  args: {
    fill: true,
    items: [
      { value: "day", label: "Day" },
      { value: "week", label: "Week" },
      { value: "month", label: "Month" },
      { value: "custom", label: "Custom range" },
    ],
    value: "week",
    "aria-label": "Period",
  },
  decorators: [
    (Story) => (
      <div className="max-w-90">
        <Story />
      </div>
    ),
  ],
};

/** It is a radio group: Tab moves into it at the chosen option, and the arrow keys move and choose at once. */
export const Keyboard: Story = {
  ...keyboardFocus("[role=\"radio\"][aria-checked=\"true\"]"),
};

/** A click chooses an option; the arrow keys move and choose at once. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Active" }));
    await expect(canvas.getByRole("radio", { name: "Active" })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("active");
    await userEvent.keyboard(readingKeys().next);
    await expect(canvas.getByRole("radio", { name: "Inactive" })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("inactive");
  },
};
