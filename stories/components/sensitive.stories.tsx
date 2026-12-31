import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Sensitive } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Components/Sensitive",
  component: Sensitive,
  args: {
    masked: true,
    revealOnClick: true,
    "aria-label": "Toggle account balance visibility",
    children: <span className="font-mono text-body font-semibold text-fg tabular-nums">$148,920.50</span>,
  },
} satisfies Meta<typeof Sensitive>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Masks sensitive figures behind a blur filter; click or press Enter/Space to reveal. */
export const Playground: Story = {};

/** Static non-interactive blur mask (`revealOnClick={false}`). */
export const StaticMask: Story = {
  args: {
    revealOnClick: false,
    "aria-label": undefined,
  },
};

/** Unmasked state (`masked={false}`). */
export const Unmasked: Story = {
  args: {
    masked: false,
  },
};

/** Keyboard focus ring on the interactive reveal toggle. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** Clicking toggles `aria-pressed` and removes `data-sensitive`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole("button", { name: /Toggle account balance visibility/ });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(toggle).toHaveAttribute("data-sensitive", "");
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(toggle).not.toHaveAttribute("data-sensitive");
  },
};
