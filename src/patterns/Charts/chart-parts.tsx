"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { cn } from "../../utils/cn";

/** One row of a chart's data: the x value and a number for each series, by key. A `null` is a gap. */
export type ChartDatum = Readonly<Record<string, string | number | null>>;

export interface ChartSeries {
  /** The key of the number in each datum. */
  key: string;
  /** The series' name, in the user's language: the legend, the tooltip and the data table say it. */
  label: string;
  /** A CSS colour or variable, e.g. `"var(--fast-tone-success-solid)"`. The chart tokens in order of use if omitted. */
  color?: string | undefined;
}

/** What the charts that draw against two axes (line, area, bar) take. */
export interface CartesianChartProps {
  data: readonly ChartDatum[];
  /** The key of the x value in each datum: a month, a date, a category. */
  xKey: string;
  /** What the x values are called, for the data table a screen reader reads: "Month". The `xKey` if omitted. */
  xLabel?: string | undefined;
  /** The measures to draw, one line, area or bar group each. Five is the most the colours can tell apart. */
  series: readonly ChartSeries[];
  /** What the chart shows, e.g. "Orders per month". It names the chart and its data table. */
  "aria-label": string;
  /** The height of the plot in pixels. Default 240. The width is the container's. */
  height?: number | undefined;
  /** Writes an x value on the axis, in the tooltip and in the data table. */
  formatX?: ((value: string | number) => string) | undefined;
  /** Writes a number on the value axis, in the tooltip and in the data table: `(n) => `${n} kr``. */
  formatValue?: ((value: number) => string) | undefined;
  /** Leave out the legend under the chart (for one series, whose name the heading says). */
  hideLegend?: boolean | undefined;
  /** Leave out the grid lines. */
  hideGrid?: boolean | undefined;
  className?: string | undefined;
}

/** The colour of the series at `index`: its own, or the chart token for its place (the first five, then round again). */
export const seriesColor = (index: number, color?: string): string => color ?? `var(--fast-chart-${String((index % 5) + 1)})`;

/** The text style of axis ticks, from the chart tokens. */
export const AXIS_TICK = { fill: "var(--fast-chart-axis)", fontSize: 12 } as const;
/** The line along the x axis. */
export const AXIS_LINE = { stroke: "var(--fast-chart-grid)" } as const;
export const GRID_STROKE = "var(--fast-chart-grid)";
/** The guide that follows the pointer. */
export const CURSOR_STROKE = { stroke: "var(--fast-chart-axis)", strokeDasharray: "3 3" } as const;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** Whether the visitor asks for less motion: a chart then draws at once instead of growing. */
export const usePrefersReducedMotion = (): boolean =>
  useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCED_MOTION);
      query.addEventListener("change", onChange);
      return () => {
        query.removeEventListener("change", onChange);
      };
    },
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );

interface LegendItem {
  label: string;
  color: string;
  /** Written after the label, e.g. a donut slice's value. */
  value?: string | undefined;
}

/** The swatches and names under a chart. Decorative: the data table already says all of it to a screen reader. */
export const ChartLegend = ({ items }: { items: readonly LegendItem[] }) => (
  <ul aria-hidden="true" className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-caption text-fg-secondary">
    {items.map((item) => (
      <li key={item.label} className="inline-flex items-center gap-1.5">
        <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
        <span>{item.label}</span>
        {item.value ? <span className="font-medium text-fg">{item.value}</span> : null}
      </li>
    ))}
  </ul>
);

interface TooltipRow {
  name?: unknown;
  value?: unknown;
  color?: string | undefined;
  stroke?: string | undefined;
  fill?: string | undefined;
}

interface ChartTooltipProps {
  active?: boolean | undefined;
  payload?: readonly TooltipRow[] | undefined;
  label?: unknown;
  /** Writes the heading, the x value. */
  formatLabel?: ((value: string | number) => string) | undefined;
  formatValue?: ((value: number) => string) | undefined;
}

/** The box that follows the pointer over a chart: the x value, and a swatch, a name and a value for each series. */
export const ChartTooltip = ({ active, payload, label, formatLabel, formatValue }: ChartTooltipProps) => {
  if (!active || !payload || payload.length === 0) return null;
  const heading = typeof label === "string" || typeof label === "number" ? (formatLabel ? formatLabel(label) : String(label)) : null;
  return (
    <div className="box-border min-w-32 rounded-md border border-line bg-surface px-3 py-2 text-caption text-fg shadow-md">
      {heading ? <p className="m-0 mb-1 font-semibold">{heading}</p> : null}
      {payload.map((row, index) => (
        <p key={`${String(row.name)}-${String(index)}`} className="m-0 flex items-center gap-2">
          <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: row.color ?? row.stroke ?? row.fill }} />
          <span className="flex-1 text-fg-secondary">{String(row.name)}</span>
          <span className="font-medium tabular-nums">
            {typeof row.value === "number" ? (formatValue ? formatValue(row.value) : String(row.value)) : String(row.value)}
          </span>
        </p>
      ))}
    </div>
  );
};

interface ChartFrameProps {
  /** The plot. It is hidden from a screen reader, which reads `table` instead. */
  children: ReactNode;
  height: number;
  legend?: ReactNode;
  /** The data as a table, visually hidden. */
  table: ReactNode;
  "aria-label": string;
  className?: string | undefined;
}

/**
 * What every chart sits in: the plot at a set height, always left to right (an axis of numbers or dates reads that
 * way in a right-to-left language too), the legend under it, and the data as a table that only a screen reader
 * sees. The drawing is for the eyes; the table carries the same numbers for everyone else.
 */
export const ChartFrame = ({ children, height, legend, table, "aria-label": ariaLabel, className }: ChartFrameProps) => (
  <div role="group" aria-label={ariaLabel} className={cn("flex w-full min-w-0 flex-col gap-3", className)}>
    <div dir="ltr" aria-hidden="true" className="w-full min-w-0" style={{ height }}>
      {children}
    </div>
    {legend}
    {table}
  </div>
);

interface DataTableProps {
  caption: string;
  data: readonly ChartDatum[];
  xKey: string;
  xLabel?: string | undefined;
  series: readonly ChartSeries[];
  formatX?: ((value: string | number) => string) | undefined;
  formatValue?: ((value: number) => string) | undefined;
}

/** The chart's data as a table that only a screen reader sees: a row for each x value, a column for each series. */
export const ChartDataTable = ({ caption, data, xKey, xLabel, series, formatX, formatValue }: DataTableProps) => (
  <table className="sr-only">
    <caption>{caption}</caption>
    <thead>
      <tr>
        <th scope="col">{xLabel ?? xKey}</th>
        {series.map((item) => (
          <th key={item.key} scope="col">
            {item.label}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {data.map((row, index) => {
        const x = row[xKey];
        return (
          <tr key={`${String(x)}-${String(index)}`}>
            <th scope="row">{x === null || x === undefined ? "" : formatX ? formatX(x) : String(x)}</th>
            {series.map((item) => {
              const value = row[item.key];
              return <td key={item.key}>{typeof value === "number" ? (formatValue ? formatValue(value) : String(value)) : ""}</td>;
            })}
          </tr>
        );
      })}
    </tbody>
  </table>
);
