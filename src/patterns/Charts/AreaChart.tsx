"use client";

import {
  Area,
  AreaChart as RechartsAreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AXIS_LINE,
  AXIS_TICK,
  ChartDataTable,
  ChartFrame,
  ChartLegend,
  ChartTooltip,
  CURSOR_STROKE,
  GRID_STROKE,
  seriesColor,
  seriesDash,
  useChartFontVersion,
  usePrefersReducedMotion,
  type CartesianChartProps,
} from "./chart-parts";

export interface AreaChartProps extends CartesianChartProps {
  /** Stack the series on top of each other, so the top edge is their total. Otherwise each is drawn from the axis. */
  stacked?: boolean | undefined;
  /** How the edge runs between points: straight, smoothed (`monotone`, default) or in steps. */
  curve?: "linear" | "monotone" | "step" | undefined;
}

/**
 * Filled areas over a shared x axis: a volume over time, or with `stacked` how a total divides into parts. The
 * colours are the chart tokens, and the top edge of each area after the first is dashed or dotted in its own way (the
 * legend shows the same). The data is also given to a screen reader as a table.
 */
export const AreaChart = ({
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
  curve = "monotone",
  className,
}: AreaChartProps) => {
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
            items={series.map((item, index) => ({
              label: item.label,
              color: seriesColor(index, item.color),
              line: { dash: seriesDash(index) },
            }))}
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
        <RechartsAreaChart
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
            cursor={CURSOR_STROKE}
            content={(props) => <ChartTooltip {...props} formatLabel={formatX} formatValue={formatValue} />}
          />
          {series.map((item, index) => (
            <Area
              key={item.key}
              type={curve}
              dataKey={item.key}
              name={item.label}
              {...(stacked ? { stackId: "stack" } : {})}
              stroke={seriesColor(index, item.color)}
              strokeWidth={2}
              {...(seriesDash(index) ? { strokeDasharray: seriesDash(index) } : {})}
              fill={seriesColor(index, item.color)}
              fillOpacity={0.18}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--fast-surface)" }}
              isAnimationActive={!reduceMotion && font.version === 0}
              animationDuration={400}
            />
          ))}
        </RechartsAreaChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
};
