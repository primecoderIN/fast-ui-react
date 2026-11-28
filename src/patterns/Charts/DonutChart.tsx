"use client";

import type { ReactNode } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { ChartFrame, ChartLegend, ChartTooltip, seriesColor, usePrefersReducedMotion } from "./chart-parts";

export interface DonutSlice {
  /** Identifies the slice. */
  id: string;
  /** The slice's name, in the user's language. */
  label: string;
  /** Its size: a count or an amount. The slices are drawn in proportion to their values. */
  value: number;
  /** A CSS colour or variable. The chart tokens in order of use if omitted. */
  color?: string | undefined;
}

export interface DonutChartProps {
  /** The slices, in the order they go round the ring. With none nothing is drawn, and the data table has no rows. */
  slices: readonly DonutSlice[];
  /** What the chart shows, e.g. "Orders by status". It names the chart and its data table. */
  "aria-label": string;
  /** The heading of the data table's column of slice names, e.g. "Status". */
  nameLabel: string;
  /** The heading of the data table's column of values, e.g. "Orders". */
  valueLabel: string;
  /** Writes a value in the legend, the tooltip and the data table. */
  formatValue?: ((value: number) => string) | undefined;
  /** In the hole: a total, a score. It is hidden from a screen reader, so the data table must say the same. */
  centerLabel?: ReactNode | undefined;
  /** The size of the ring in pixels. Default 220. */
  size?: number | undefined;
  /** Leave out the legend under the chart. */
  hideLegend?: boolean | undefined;
  /** Extra classes for the chart's box. Merged last. */
  className?: string | undefined;
}

/**
 * A ring divided into slices: how a whole splits into a few parts (five or fewer read well). The legend gives each
 * slice's name and value, and the data is also given to a screen reader as a table. The colours are the chart
 * tokens, so it follows the theme.
 */
export const DonutChart = ({
  slices,
  "aria-label": ariaLabel,
  nameLabel,
  valueLabel,
  formatValue,
  centerLabel,
  size = 220,
  hideLegend = false,
  className,
}: DonutChartProps) => {
  const reduceMotion = usePrefersReducedMotion();
  const write = (value: number) => (formatValue ? formatValue(value) : String(value));

  return (
    <ChartFrame
      aria-label={ariaLabel}
      height={size}
      {...(className ? { className } : {})}
      legend={
        hideLegend ? null : (
          <ChartLegend
            items={slices.map((slice, index) => ({
              label: slice.label,
              color: seriesColor(index, slice.color),
              value: write(slice.value),
            }))}
          />
        )
      }
      table={
        <table className="sr-only">
          <caption>{ariaLabel}</caption>
          <thead>
            <tr>
              <th scope="col">{nameLabel}</th>
              <th scope="col">{valueLabel}</th>
            </tr>
          </thead>
          <tbody>
            {slices.map((slice) => (
              <tr key={slice.id}>
                <th scope="row">{slice.label}</th>
                <td>{write(slice.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    >
      <div className="relative size-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart accessibilityLayer={false}>
            <Tooltip content={(props) => <ChartTooltip {...props} formatValue={formatValue} />} />
            <Pie
              data={slices.map((slice) => ({ ...slice }))}
              dataKey="value"
              nameKey="label"
              // The ring is for the eyes (its data is the table), so it takes no place in the Tab order.
              rootTabIndex={-1}
              innerRadius="62%"
              outerRadius="100%"
              paddingAngle={slices.length > 1 ? 2 : 0}
              stroke="var(--fast-surface)"
              strokeWidth={2}
              isAnimationActive={!reduceMotion}
              animationDuration={400}
            >
              {slices.map((slice, index) => (
                <Cell key={slice.id} fill={seriesColor(index, slice.color)} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {centerLabel ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-center text-body font-semibold text-fg">
            {centerLabel}
          </div>
        ) : null}
      </div>
    </ChartFrame>
  );
};
