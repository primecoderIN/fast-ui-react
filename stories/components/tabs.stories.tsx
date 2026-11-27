import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Activity, LayoutGrid, Settings } from "lucide-react";
import { Tabs, type TabItem } from "@/design-system";
import { keyboardFocus, readingKeys } from "../keyboard";

const ITEMS: readonly TabItem[] = [
  { value: "overview", label: "Overview" },
  { value: "activity", label: "Activity" },
  { value: "members", label: "Members" },
  { value: "history", label: "History", disabled: true },
];

const meta = {
  title: "Components/Tabs",
  component: Tabs,
  args: {
    items: ITEMS,
    value: "overview",
    onValueChange: fn(),
    "aria-label": "Project sections",
    size: "medium",
    children: null,
  },
  // Tabs is controlled: the story keeps the chosen tab and passes that tab's content as the panel.
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState(initial);
    return (
      <Tabs
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          onValueChange(next);
        }}
      >
        <p className="m-0 py-4 text-body-sm text-fg-secondary">The {value} panel.</p>
      </Tabs>
    );
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithIcons: Story = {
  args: {
    items: [
      { value: "overview", label: "Overview", icon: <LayoutGrid /> },
      { value: "activity", label: "Activity", icon: <Activity /> },
      { value: "settings", label: "Settings", icon: <Settings /> },
    ],
  },
};

/** Small and large only change the padding. */
export const Small: Story = {
  args: { size: "small" },
};

export const Large: Story = {
  args: { size: "large" },
};

/** Tab moves into the tab row at the selected tab. The arrow keys move between tabs (mirrored in right to left), and Enter or Space selects the focused tab. A disabled tab takes focus, so it can be found, but cannot be selected. */
export const Keyboard: Story = {
  ...keyboardFocus("[role=\"tab\"][aria-selected=\"true\"]"),
};

/**
 * A click selects a tab and shows its panel, which the tab controls and names. The arrow keys move focus and
 * Enter selects the focused tab; the disabled tab takes focus but Enter leaves it unselected, and the arrows
 * wrap from the last tab to the first.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const activity = canvas.getByRole("tab", { name: "Activity" });
    await userEvent.click(activity);
    await expect(activity).toHaveAttribute("aria-selected", "true");
    const panel = canvas.getByRole("tabpanel", { name: "Activity" });
    await expect(panel).toHaveTextContent("The activity panel.");
    await expect(activity).toHaveAttribute("aria-controls", panel.id);
    await expect(args.onValueChange).toHaveBeenLastCalledWith("activity");

    await userEvent.keyboard(readingKeys().next);
    await expect(canvas.getByRole("tab", { name: "Members" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("tab", { name: "Members" })).toHaveAttribute("aria-selected", "true");

    await userEvent.keyboard(readingKeys().next);
    const history = canvas.getByRole("tab", { name: "History" });
    await expect(history).toHaveFocus();
    await expect(history).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter}");
    await expect(history).toHaveAttribute("aria-selected", "false");
    await expect(canvas.getByRole("tab", { name: "Members" })).toHaveAttribute("aria-selected", "true");

    await userEvent.keyboard(readingKeys().next);
    await expect(canvas.getByRole("tab", { name: "Overview" })).toHaveFocus();
  },
};

/**
 * Right to left, the tab row runs from the right and the arrow keys follow it: the left arrow moves to the
 * next tab.
 */
export const RightToLeft: Story = {
  tags: ["!autodocs"],
  globals: { direction: "rtl" },
  play: async ({ canvas, userEvent }) => {
    // The physical keys on purpose: this story checks that the left arrow is "next" right to left.
    await userEvent.click(canvas.getByRole("tab", { name: "Overview" }));
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("tab", { name: "Activity" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Overview" })).toHaveFocus();
  },
};
