import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { DonutChart } from "@/design-system/charts";

const meta = {
  title: "Patterns/Charts/DonutChart",
  component: DonutChart,
  args: {
    "aria-label": "Orders by status",
    nameLabel: "Status",
    valueLabel: "Orders",
    slices: [
      { id: "shipped", label: "Shipped", value: 120 },
      { id: "pending", label: "Pending", value: 45 },
      { id: "returned", label: "Returned", value: 12 },
    ],
    centerLabel: "177",
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-90">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DonutChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A slice for each value; the legend gives each name and value, the table is for a screen reader. */
export const Playground: Story = {
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll(".recharts-pie-sector")).toHaveLength(3), {
      timeout: 4000,
    });
    const table = canvas.getByRole("table", { name: "Orders by status" });
    await expect(within(table).getByRole("rowheader", { name: "Pending" })).toBeInTheDocument();
    await expect(within(table).getByRole("cell", { name: "45" })).toBeInTheDocument();
    await expect(canvas.getByText("177")).toBeVisible();
  },
};

/** Status colours: each slice may carry its own. */
export const StatusColours: Story = {
  args: {
    slices: [
      { id: "healthy", label: "Healthy", value: 18, color: "var(--fast-tone-success-solid)" },
      { id: "in-progress", label: "In progress", value: 7, color: "var(--fast-primary-large)" },
      { id: "failed", label: "Failed", value: 2, color: "var(--fast-tone-error-solid)" },
    ],
    centerLabel: undefined,
  },
};

export const WithoutLegend: Story = { args: { hideLegend: true, size: 180 } };

/** With no slices nothing is drawn, the legend is empty and the data table has its header and no rows. */
export const Empty: Story = {
  args: { slices: [], centerLabel: undefined },
  play: async ({ canvas, canvasElement }) => {
    await expect(within(canvas.getByRole("table", { name: "Orders by status" })).getAllByRole("row")).toHaveLength(1);
    await expect(canvasElement.querySelectorAll(".recharts-pie-sector")).toHaveLength(0);
  },
};

export const Formatted: Story = {
  args: { formatValue: (value: number) => `${String(value)} orders`, valueLabel: "Orders" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("table", { name: "Orders by status" })).toBeInTheDocument();
    await expect(within(canvas.getByRole("table")).getByRole("cell", { name: "45 orders" })).toBeInTheDocument();
  },
};
