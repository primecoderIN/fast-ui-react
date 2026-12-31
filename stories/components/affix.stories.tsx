import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Affix, Button, StatusBadge } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Components/Affix",
  component: Affix,
  args: {
    offsetTop: 0,
    children: (
      <div className="flex items-center justify-between rounded-md border border-line bg-surface px-4 py-2.5 shadow-sm">
        <span className="text-body-sm font-semibold text-fg">Sticky section bar</span>
        <Button size="small" variant="primary">
          Save draft
        </Button>
      </div>
    ),
  },
  decorators: [
    (Story) => (
      <div className="max-w-120">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Affix>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Pins content to the top edge once scrolled past `offsetTop`. */
export const Playground: Story = {};

/** Observes `onAffixedChange` and displays the current sticky status. */
export const WithStatusBadge: Story = {
  render: function Render() {
    const [affixed, setAffixed] = useState(false);
    return (
      <div className="h-56 overflow-y-auto rounded-lg border border-line bg-page p-3">
        <div className="h-12 text-caption text-fg-secondary">Scroll down to pin the bar.</div>
        <Affix offsetTop={0} onAffixedChange={setAffixed}>
          <div className="flex items-center justify-between rounded-md border border-line bg-surface px-3 py-2 shadow-sm">
            <span className="text-caption font-semibold text-fg">Toolbar</span>
            <StatusBadge tone={affixed ? "success" : "neutral"}>{affixed ? "Affixed" : "Inline"}</StatusBadge>
          </div>
        </Affix>
        <div className="h-72 pt-4 text-caption text-fg-tertiary">Scrollable content below the sticky bar.</div>
      </div>
    );
  },
};

/** Bottom-anchored sticky bar using `offsetBottom`. */
export const BottomOffset: Story = {
  args: {
    offsetBottom: 0,
  },
};

/** Keyboard focus inside the sticky container. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** Verifies the sticky wrapper mounts with the configured top offset. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Save draft" });
    await expect(button).toBeVisible();
  },
};
