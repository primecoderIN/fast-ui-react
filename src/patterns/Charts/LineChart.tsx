"use client";

import {
  CartesianGrid,
  Line,
  LineChart as RechartsLineChart,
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

export interface LineChartProps extends CartesianChartProps {
  /** How the line runs between points: straight (default), smoothed (`monotone`) or in steps. */
  curve?: "linear" | "monotone" | "step" | undefined;
  /** Mark each point with a dot. Default off; the dot under the pointer always shows. */
  showDots?: boolean | undefined;
}

/**
 * Lines over a shared x axis: a trend over time, a few measures side by side. The colours are the chart tokens, so
 * it follows the theme and a tenant's branding, and each line after the first is dashed or dotted in its own way (the
 * legend shows the same), so the lines differ by more than colour. The drawing is for the eyes; a screen reader gets
 * the data as a table. It is an SVG, drawn by Recharts, and fills the width of its container.
 */
export const LineChart = ({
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
  curve = "linear",
  showDots = false,
  className,
}: LineChartProps) => {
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
        <RechartsLineChart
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
            <Line
              key={item.key}
              type={curve}
              dataKey={item.key}
              name={item.label}
              stroke={seriesColor(index, item.color)}
              strokeWidth={2}
              {...(seriesDash(index) ? { strokeDasharray: seriesDash(index) } : {})}
              dot={showDots ? { r: 3, strokeWidth: 0, fill: seriesColor(index, item.color) } : false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--fast-surface)" }}
              isAnimationActive={!reduceMotion && font.version === 0}
              animationDuration={400}
            />
          ))}
        </RechartsLineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
};
