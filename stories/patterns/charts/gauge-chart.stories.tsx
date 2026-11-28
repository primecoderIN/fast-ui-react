import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { GaugeChart } from "@/design-system/charts";

const BANDS = [
  { upTo: 60, color: "var(--fast-tone-success-solid)" },
  { upTo: 85, color: "var(--fast-tone-warning-solid)" },
  { upTo: 100, color: "var(--fast-tone-error-solid)" },
] as const;

const meta = {
  title: "Patterns/Charts/GaugeChart",
  component: GaugeChart,
  args: { value: 72, "aria-label": "CPU load", formatValue: (value: number) => `${String(value)}%`, label: "CPU load" },
} satisfies Meta<typeof GaugeChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A meter to a screen reader: its name, its value and its range. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    const meter = canvas.getByRole("meter", { name: "CPU load" });
    await expect(meter).toHaveAttribute("aria-valuenow", "72");
    await expect(meter).toHaveAttribute("aria-valuemin", "0");
    await expect(meter).toHaveAttribute("aria-valuemax", "100");
    await expect(meter).toHaveAttribute("aria-valuetext", "72%");
    await expect(canvas.getByText("72%")).toBeVisible();
    // The arc runs left to right on every page, but the words under it are in the page's direction.
    await expect(canvas.getByText("72%").parentElement).toHaveAttribute(
      "dir",
      document.documentElement.dir === "rtl" ? "rtl" : "ltr",
    );
    // The arc is the chart token, so it follows the theme and a tenant's branding.
    await expect(meter.querySelectorAll("path")[1]?.getAttribute("stroke")).toBe("var(--fast-chart-1)");
  },
};

/** With bands the arc takes the colour of the one the value is in: green, then amber, then red. */
export const WithBands: Story = {
  args: { bands: BANDS },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("meter").querySelectorAll("path")[1]?.getAttribute("stroke")).toBe(
      "var(--fast-tone-warning-solid)",
    );
  },
};

export const Low: Story = {
  args: { value: 18, bands: BANDS },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("meter").querySelectorAll("path")[1]?.getAttribute("stroke")).toBe(
      "var(--fast-tone-success-solid)",
    );
  },
};

export const Critical: Story = { args: { value: 94, bands: BANDS } };

/** `min` and `max` set the range, and `showRange` writes them under the ends of the arc. */
export const WithRange: Story = {
  args: {
    value: 21,
    min: -10,
    max: 40,
    showRange: true,
    formatValue: (value: number) => `${String(value)}°C`,
    label: "Temperature",
    "aria-label": "Temperature",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("meter")).toHaveAttribute("aria-valuemin", "-10");
    await expect(canvas.getByText("-10°C")).toBeVisible();
    await expect(canvas.getByText("40°C")).toBeVisible();
  },
};

/** An empty gauge draws no arc, only the track. */
export const Empty: Story = {
  args: { value: 0 },
  play: async ({ canvas }) => {
    const arc = canvas.getByRole("meter").querySelectorAll("path")[1];
    await expect(arc ? getComputedStyle(arc).display : "").toBe("none");
  },
};

/** A value past the maximum is drawn full; the meter's value stays in its range, and its text says the value as it is. */
export const OverRange: Story = {
  args: { value: 130, bands: BANDS },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("meter")).toHaveAttribute("aria-valuenow", "100");
    await expect(canvas.getByRole("meter")).toHaveAttribute("aria-valuetext", "130%");
    await expect(canvas.getByRole("meter").querySelectorAll("path")[1]?.getAttribute("stroke-dasharray")).toBe(
      "100 100",
    );
  },
};

/** A value that is not a number counts as the minimum for the meter's value. */
export const NotANumber: Story = {
  args: {
    value: Number.NaN,
    formatValue: (value: number) => (Number.isNaN(value) ? "No reading" : `${String(value)}%`),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("meter")).toHaveAttribute("aria-valuenow", "0");
    await expect(canvas.getByRole("meter")).toHaveAttribute("aria-valuetext", "No reading");
  },
};

export const Small: Story = { args: { size: 120, label: undefined } };

export const Large: Story = { args: { size: 320 } };
