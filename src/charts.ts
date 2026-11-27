// `@primecoderin/fast-ui-react/charts`: the charts, drawn by Recharts. They are a separate entry so that recharts is needed
// only by an app that imports them: the main entry never loads it. Each draws an SVG that follows the theme (the
// colours are the `--fast-chart-*` tokens) and gives a screen reader the same data as a table.

export type { CartesianChartProps, ChartDatum, ChartSeries } from "./patterns/Charts/chart-parts";
export { LineChart, type LineChartProps } from "./patterns/Charts/LineChart";
export { AreaChart, type AreaChartProps } from "./patterns/Charts/AreaChart";
export { BarChart, type BarChartProps } from "./patterns/Charts/BarChart";
export { DonutChart, type DonutChartProps, type DonutSlice } from "./patterns/Charts/DonutChart";
export { Sparkline, type SparklineProps } from "./patterns/Charts/Sparkline";
export { GaugeChart, type GaugeBand, type GaugeChartProps } from "./patterns/Charts/GaugeChart";
