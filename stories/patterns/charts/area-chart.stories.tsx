import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { AreaChart } from "@/design-system/charts";
import { CARTESIAN_ARGS } from "./chart-data";

const meta = {
  title: "Patterns/Charts/AreaChart",
  component: AreaChart,
  args: CARTESIAN_ARGS,
  decorators: [
    (Story) => (
      <div className="w-full max-w-160">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AreaChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll(".recharts-area")).toHaveLength(2));
    await expect(canvas.getByRole("table", { name: "Orders and returns per month" })).toBeInTheDocument();
    // The second area's edge is dashed, and so is its legend swatch.
    await expect(canvasElement.querySelectorAll(".recharts-area-curve")[1]).toHaveAttribute("stroke-dasharray", "8 4");
    await expect(canvasElement.querySelectorAll("ul line")[1]).toHaveAttribute("stroke-dasharray", "8 4");
  },
};

/** `stacked` piles the series up, so the top edge is their total. */
export const Stacked: Story = {
  args: { stacked: true },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll(".recharts-area")).toHaveLength(2));
  },
};

export const Straight: Story = { args: { curve: "linear" } };

/** With no data the chart draws its axes only, and its data table has its header and no rows. */
export const Empty: Story = {
  args: { data: [] },
  play: async ({ canvas }) => {
    await expect(
      within(canvas.getByRole("table", { name: "Orders and returns per month" })).getAllByRole("row"),
    ).toHaveLength(1);
  },
};
