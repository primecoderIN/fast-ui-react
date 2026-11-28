import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, waitFor, within } from "storybook/test";
import { LineChart } from "@/design-system/charts";
import { CARTESIAN_ARGS, ORDERS } from "./chart-data";

const meta = {
  title: "Patterns/Charts/LineChart",
  component: LineChart,
  args: CARTESIAN_ARGS,
  decorators: [
    (Story) => (
      <div className="w-full max-w-160">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LineChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One line for each series, in the chart tokens' colours; the data is also a table for a screen reader. */
export const Playground: Story = {
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll(".recharts-line")).toHaveLength(2));
    const table = canvas.getByRole("table", { name: "Orders and returns per month" });
    await expect(within(table).getAllByRole("row")).toHaveLength(7);
    await expect(within(table).getByRole("columnheader", { name: "Returns" })).toBeInTheDocument();
    await expect(within(table).getByRole("rowheader", { name: "Mar" })).toBeInTheDocument();
    // The colours are the chart tokens, so they follow the theme.
    const stroke = canvasElement.querySelector(".recharts-line-curve")?.getAttribute("stroke");
    await expect(stroke).toBe("var(--fast-chart-1)");
    // The lines differ by more than colour: the second is dashed, and its legend swatch is the same dashed line.
    const swatches = canvasElement.querySelectorAll("ul line");
    await expect(swatches[0]).not.toHaveAttribute("stroke-dasharray");
    await expect(swatches[1]).toHaveAttribute("stroke-dasharray", "8 4");
    await waitFor(() =>
      expect(canvasElement.querySelectorAll(".recharts-line-curve")[1]?.getAttribute("stroke-dasharray")).toMatch(
        /^8(px)?[ ,]+4/,
      ),
    );
    // The ticks are the caption size, from its token.
    const tick = canvasElement.querySelector(".recharts-cartesian-axis-tick-value");
    await expect(tick).toHaveAttribute("font-size", "var(--fast-text-caption)");
    await expect(tick ? getComputedStyle(tick).fontSize : "").toBe(
      getComputedStyle(document.documentElement).getPropertyValue("--fast-text-caption").trim(),
    );
  },
};

/** `formatValue` writes the numbers on the axis, in the tooltip and in the table. */
export const Formatted: Story = {
  args: {
    series: [{ key: "revenue", label: "Revenue" }],
    "aria-label": "Revenue per month",
    formatValue: (value: number) => `$${value.toLocaleString("en")}`,
  },
  play: async ({ canvas }) => {
    await expect(
      within(canvas.getByRole("table", { name: "Revenue per month" })).getByRole("cell", { name: "$7,600" }),
    ).toBeInTheDocument();
  },
};

/** One series, so the heading names it and the legend is left out. */
export const SingleSeries: Story = {
  args: { series: ORDERS, hideLegend: true, curve: "monotone", showDots: true, "aria-label": "Orders per month" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("ul")).toBeNull();
  },
};

/** A series' own colour is any CSS colour or variable. */
export const CustomColour: Story = {
  args: { series: [{ key: "orders", label: "Orders", color: "var(--fast-tone-success-solid)" }] },
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector(".recharts-line-curve")?.getAttribute("stroke")).toBe(
        "var(--fast-tone-success-solid)",
      ),
    );
  },
};

export const Short: Story = { args: { height: 140, hideGrid: true } };

/** With no data the chart draws its axes only, and its data table has its header and no rows. */
export const Empty: Story = {
  args: { data: [] },
  play: async ({ canvas }) => {
    await expect(
      within(canvas.getByRole("table", { name: "Orders and returns per month" })).getAllByRole("row"),
    ).toHaveLength(1);
  },
};

/**
 * When the font changes (a theme with another font family, the switch to right to left, a web font that loads),
 * the chart draws again, so the value axis is measured in the new font.
 */
export const FontChangeInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll(".recharts-line")).toHaveLength(2));
    const before = canvasElement.querySelector(".recharts-surface");
    const frame = canvasElement.querySelector<HTMLElement>("[role=group]");
    if (!frame) throw new Error("No chart");
    frame.style.fontFamily = '"Courier New", monospace';
    await waitFor(() => expect(canvasElement.querySelector(".recharts-surface")).not.toBe(before));
    await waitFor(() => expect(canvasElement.querySelectorAll(".recharts-line")).toHaveLength(2));
  },
};

/** The tooltip shows the values of the x value under the pointer. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll(".recharts-line")).toHaveLength(2));
    const plot = canvasElement.querySelector<HTMLElement>(".recharts-wrapper");
    if (!plot) throw new Error("No chart");
    // The pointer is moved to the middle of the plot: the chart reads where it is from the event's position.
    const box = plot.getBoundingClientRect();
    await fireEvent.mouseMove(plot, { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 });
    await waitFor(() =>
      expect(canvasElement.querySelector(".recharts-tooltip-wrapper")?.textContent).toMatch(/Orders.*Returns/),
    );
    // The plot is always left to right; the tooltip takes the page's direction back for its words.
    await expect(canvasElement.querySelector(".recharts-tooltip-wrapper > div")).toHaveAttribute(
      "dir",
      document.documentElement.dir === "rtl" ? "rtl" : "ltr",
    );
  },
};
