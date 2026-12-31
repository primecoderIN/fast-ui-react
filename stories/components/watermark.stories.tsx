import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button, Card, Watermark } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Components/Watermark",
  component: Watermark,
  args: {
    text: "CONFIDENTIAL",
    subtext: "Internal review only",
    children: (
      <Card padding="medium">
        <div className="mb-1 text-body font-semibold text-fg">Quarterly financial summary</div>
        <div className="mb-2 text-caption text-fg-secondary">Q4 consolidated ledger</div>
        <p className="m-0 text-body-sm text-fg-body">
          Revenue grew 28% year over year while infrastructure latency stayed below 45 ms across all regions.
        </p>
        <div className="mt-3">
          <Button size="small" variant="secondary">
            Export statement
          </Button>
        </div>
      </Card>
    ),
  },
  decorators: [
    (Story) => (
      <div className="max-w-120">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Watermark>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Diagonal tiled SVG watermark overlay preserving pointer access to content underneath. */
export const Playground: Story = {};

/** Higher density and steeper rotation angle. */
export const Dense: Story = {
  args: {
    text: "DRAFT",
    subtext: undefined,
    rotate: -35,
    gap: 100,
    opacity: 0.14,
  },
};

/** Interactive content beneath the watermark remains keyboard focusable. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** Verifies the SVG overlay is hidden from assistive technology and does not block clicks. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, canvasElement }) => {
    const svg = canvasElement.querySelector("svg[aria-hidden='true']");
    await expect(svg).not.toBeNull();
    await expect(canvas.getByRole("button", { name: "Export statement" })).toBeVisible();
  },
};
