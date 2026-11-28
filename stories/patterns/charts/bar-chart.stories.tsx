import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { BarChart } from "@/design-system/charts";
import { CARTESIAN_ARGS } from "./chart-data";

const meta = {
  title: "Patterns/Charts/BarChart",
  component: BarChart,
  args: CARTESIAN_ARGS,
  decorators: [
    (Story) => (
      <div className="w-full max-w-160">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Bars side by side for each month: six months and two series are twelve bars. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll(".recharts-bar-rectangle")).toHaveLength(12), {
      timeout: 4000,
    });
  },
};

/** `stacked` puts the series in one bar for each month. */
export const Stacked: Story = {
  args: { stacked: true },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll(".recharts-bar-rectangle")).toHaveLength(12), {
      timeout: 4000,
    });
  },
};

export const SingleSeries: Story = {
  args: { series: [{ key: "orders", label: "Orders" }], hideLegend: true, "aria-label": "Orders per month" },
};

/** With no data the chart draws its axes only, and its data table has its header and no rows. */
export const Empty: Story = {
  args: { data: [] },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      within(canvas.getByRole("table", { name: "Orders and returns per month" })).getAllByRole("row"),
    ).toHaveLength(1);
    await expect(canvasElement.querySelectorAll(".recharts-bar-rectangle")).toHaveLength(0);
  },
};
