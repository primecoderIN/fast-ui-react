import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Card } from "@/design-system";
import { Sparkline } from "@/design-system/charts";

const meta = {
  title: "Patterns/Charts/Sparkline",
  component: Sparkline,
  args: { values: [3, 5, 4, 8, 6, 9, 12], "aria-label": "Sales, last 7 days: rising" },
} satisfies Meta<typeof Sparkline>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An image named in words, since the line has no numbers. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    const image = canvas.getByRole("img", { name: "Sales, last 7 days: rising" });
    await expect(image.querySelector("path")?.getAttribute("d")).toBe(
      "M0 100 L16.67 77.78 L33.33 88.89 L50 44.44 L66.67 66.67 L83.33 33.33 L100 0",
    );
    await expect(image.querySelector("path")?.getAttribute("stroke")).toBe("var(--fast-chart-1)");
  },
};

export const Area: Story = {
  args: { variant: "area" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img").querySelectorAll("path")).toHaveLength(2);
  },
};

export const Falling: Story = {
  args: {
    values: [12, 9, 10, 6, 4, 2],
    color: "var(--fast-tone-error-solid)",
    "aria-label": "Returns, last 6 days: falling",
  },
};

export const Bigger: Story = { args: { width: 160, height: 48 } };

/** In a row of text or a card: it sits in the line and takes no space beyond its box. */
export const InACard: Story = {
  render: () => (
    <Card>
      <div className="flex items-center justify-between gap-6">
        <div>
          <p className="m-0 text-caption text-fg-secondary">Orders this week</p>
          <p className="m-0 text-h3 font-semibold text-fg">1,284</p>
        </div>
        <Sparkline values={[3, 5, 4, 8, 6, 9, 12]} aria-label="Orders, last 7 days: rising" variant="area" />
      </div>
    </Card>
  ),
};
