import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { ScrollArea } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const LINES = Array.from({ length: 30 }, (_, index) => `Event ${String(index + 1)}: a deploy finished`);

const meta = {
  title: "Components/ScrollArea",
  component: ScrollArea,
  args: {
    "aria-label": "Activity log",
    style: { maxHeight: 160 },
    children: (
      <ul className="m-0 list-none p-3 text-body-sm text-fg-body">
        {LINES.map((line) => (
          <li key={line} className="py-1">
            {line}
          </li>
        ))}
      </ul>
    ),
  },
  decorators: [
    (Story) => (
      <div className="w-80 rounded-md border border-line">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ScrollArea>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Taller than its `maxHeight`, so it scrolls; the region is named and takes the keyboard focus. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    const region = canvas.getByRole("region", { name: "Activity log" });
    await expect(region).toHaveAttribute("tabindex", "0");
    await expect(region.scrollHeight).toBeGreaterThan(region.clientHeight);
  },
};

/** Sideways: a wide table or a long line. */
export const Horizontal: Story = {
  args: {
    orientation: "horizontal",
    "aria-label": "Wide table",
    style: undefined,
    children: (
      <div className="w-200 p-3 text-body-sm whitespace-nowrap text-fg-body">
        A line of text that is much wider than the area it sits in, so the area scrolls sideways.
      </div>
    ),
  },
  play: async ({ canvas }) => {
    const region = canvas.getByRole("region", { name: "Wide table" });
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
  },
};

export const Both: Story = {
  args: {
    orientation: "both",
    style: { height: 160 },
    children: (
      <div className="h-80 w-200 p-3 text-body-sm text-fg-body">Content larger than the area in both directions.</div>
    ),
  },
};

/**
 * Tab reaches the region, which shows the focus ring; there the arrow keys, Page Up and Page Down, Home and End
 * scroll it (the browser's own scrolling, which a test's key presses do not reach).
 */
export const Keyboard: Story = { ...keyboardFocus('[role="region"]') };

/**
 * The region takes the keyboard focus, so a person who cannot use a pointer scrolls it with the arrow keys, Page Up
 * and Page Down, Home and End (the browser's own scrolling; a test cannot press them for the browser).
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("region", { name: "Activity log" })).toHaveFocus();
  },
};
