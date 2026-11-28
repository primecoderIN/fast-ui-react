"use client";

import { Bar, BarChart as RechartsBarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  AXIS_LINE,
  AXIS_TICK,
  ChartDataTable,
  ChartFrame,
  ChartLegend,
  ChartTooltip,
  GRID_STROKE,
  seriesColor,
  useChartFontVersion,
  usePrefersReducedMotion,
  type CartesianChartProps,
} from "./chart-parts";

export interface BarChartProps extends CartesianChartProps {
  /** Stack the series into one bar for each x value, so the bar's height is their total. Otherwise they stand side by side. */
  stacked?: boolean | undefined;
}

/**
 * Bars for each x value: a comparison between categories, or with `stacked` how each total divides into parts. The
 * colours are the chart tokens and the data is also given to a screen reader as a table. Unlike the lines of a
 * LineChart, the bars of several series differ only by colour and by their place in each group.
 */
export const BarChart = ({
  data,
  xKey,
  xLabel,
  series,
  "aria-label": ariaLabel,
  height = 240,
  formatX,
  formatValue,
  hideLegend = false,
  hideGrid = false,
  stacked = false,
  className,
}: BarChartProps) => {
  const reduceMotion = usePrefersReducedMotion();
  const font = useChartFontVersion();

  return (
    <ChartFrame
      aria-label={ariaLabel}
      height={height}
      fontProbe={font.probe}
      {...(className ? { className } : {})}
      legend={
        hideLegend ? null : (
          <ChartLegend
            items={series.map((item, index) => ({ label: item.label, color: seriesColor(index, item.color) }))}
          />
        )
      }
      table={
        <ChartDataTable
          caption={ariaLabel}
          data={data}
          xKey={xKey}
          xLabel={xLabel}
          series={series}
          formatX={formatX}
          formatValue={formatValue}
        />
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        {/* A new font draws the chart again, so the value axis is measured in it; only the first drawing grows. */}
        <RechartsBarChart
          key={font.version}
          data={[...data]}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
          accessibilityLayer={false}
        >
          {hideGrid ? null : <CartesianGrid vertical={false} stroke={GRID_STROKE} />}
          <XAxis
            dataKey={xKey}
            tickLine={false}
            axisLine={AXIS_LINE}
            tick={AXIS_TICK}
            {...(formatX ? { tickFormatter: formatX } : {})}
          />
          <YAxis
            width="auto"
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
            {...(formatValue ? { tickFormatter: formatValue } : {})}
          />
          <Tooltip
            cursor={{ fill: "var(--fast-chart-grid)", fillOpacity: 0.6 }}
            content={(props) => <ChartTooltip {...props} formatLabel={formatX} formatValue={formatValue} />}
          />
          {series.map((item, index) => (
            <Bar
              key={item.key}
              dataKey={item.key}
              name={item.label}
              {...(stacked ? { stackId: "stack" } : {})}
              fill={seriesColor(index, item.color)}
              maxBarSize={40}
              radius={stacked ? 0 : [4, 4, 0, 0]}
              isAnimationActive={!reduceMotion && font.version === 0}
              animationDuration={400}
            />
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
};
