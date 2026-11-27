import type { ChartDatum, ChartSeries } from "@/design-system/charts";

/** Six months of orders and returns, for the chart stories. */
export const MONTHS: readonly ChartDatum[] = [
  { month: "Jan", orders: 120, returns: 12, revenue: 4100 },
  { month: "Feb", orders: 150, returns: 18, revenue: 5200 },
  { month: "Mar", orders: 135, returns: 9, revenue: 4700 },
  { month: "Apr", orders: 180, returns: 22, revenue: 6300 },
  { month: "May", orders: 210, returns: 16, revenue: 7600 },
  { month: "Jun", orders: 195, returns: 11, revenue: 7000 },
];

export const ORDERS: readonly ChartSeries[] = [{ key: "orders", label: "Orders" }];
export const ORDERS_AND_RETURNS: readonly ChartSeries[] = [
  { key: "orders", label: "Orders" },
  { key: "returns", label: "Returns" },
];

/** What the cartesian charts' stories share. */
export const CARTESIAN_ARGS = {
  data: MONTHS,
  xKey: "month",
  xLabel: "Month",
  series: ORDERS_AND_RETURNS,
  "aria-label": "Orders and returns per month",
} as const;
