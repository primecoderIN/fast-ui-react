import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor } from "storybook/test";
import { Pencil } from "lucide-react";
import { Button, Tooltip, createTooltipGroup } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Components/Tooltip",
  component: Tooltip,
  args: {
    content: "Edit",
    side: "top",
    children: <Button variant="icon" aria-label="Edit" icon={<Pencil />} />,
  },
  decorators: [
    (Story) => (
      <div className="flex justify-center py-10">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Hover or focus the button. The tooltip only repeats the button's own accessible name: it never shows on touch. */
export const Playground: Story = {};

/** `inline-start` and `inline-end` follow the text direction. */
export const Sides: Story = {
  render: () => (
    <div className="flex gap-3">
      {(["top", "bottom", "inline-start", "inline-end"] as const).map((side) => (
        <Tooltip key={side} content={`Shown ${side}`} side={side}>
          <Button size="small">{side}</Button>
        </Tooltip>
      ))}
    </div>
  ),
};

const readings = createTooltipGroup();
const MEASURES = ["Views", "Visitors", "Sign-ups", "Orders", "Returns", "Reviews"];

/**
 * `createTooltipGroup()`: many triggers share one tooltip, for a table where every figure explains
 * itself on hover. Create the group once at module level, render its `Host` once and wrap each figure
 * in its `Trigger`.
 */
export const Group: Story = {
  render: () => (
    <div className="flex gap-4">
      <readings.Host />
      {MEASURES.map((measure, index) => (
        <readings.Trigger key={measure} content={measure}>
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable tooltip trigger demo */}
          <span tabIndex={0} className="rounded-sm text-body-sm text-fg tabular-nums">
            {(index * 7.3).toFixed(1)}
          </span>
        </readings.Trigger>
      ))}
    </div>
  ),
};

/** The tooltip shows on keyboard focus as well as on hover, and Escape hides it. It never shows on touch, so the trigger needs its own accessible name. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Hover shows the tooltip and moving away hides it. Keyboard focus shows it too, and Escape hides it. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Edit" });
    // The tooltip fades in from opacity 0, so the check waits for it to show.
    await userEvent.hover(button);
    await waitFor(() => expect(screen.getByText("Edit")).toBeVisible());
    await userEvent.unhover(button);
    await waitFor(() => expect(screen.queryByText("Edit")).not.toBeInTheDocument());

    await userEvent.tab();
    await expect(button).toHaveFocus();
    await waitFor(() => expect(screen.getByText("Edit")).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByText("Edit")).not.toBeInTheDocument());
  },
};
