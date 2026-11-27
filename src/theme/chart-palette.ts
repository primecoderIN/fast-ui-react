import type { ThemeMode } from "../types/direction";

/** An RGBA colour for canvas and WebGL layers: red, green, blue and alpha, each 0 to 255. */
export type RgbaColor = readonly [number, number, number, number];

/** A line colour of a chart that plots several measures. */
export interface ChartMeasure {
  color: string;
  /** A mark (a check, a tick) drawn on top of the colour. */
  onColor: string;
}

/**
 * Colours for charts. Chart libraries draw to a canvas and cannot read CSS
 * variables, so these are resolved values: pick them with the theme mode. They
 * mirror the primary and tone tokens in `styles/tokens.css` (`--fast-primary*`,
 * `--fast-tone-*-solid`) and add the chart roles (categorical series, status
 * colours, grid, axis, measures, cursor); change them together. A tenant's branding
 * (`applyTenantBranding`) does not reach these.
 */
export interface ChartPalette {
  /** The brand teal, for filled areas and bars. */
  primary: string;
  /** A teal that holds 3:1 against the surface: use it for lines and other thin marks. */
  primaryStrong: string;
  /** The pale teal for bars that are not the one being pointed at. */
  primaryMuted: string;
  /** Categorical series, in order of use. Few on purpose: five is the most to tell apart. */
  series: readonly string[];
  /** Meaning-bearing status colours, e.g. a donut chart of item statuses. */
  status: {
    success: string;
    info: string;
    neutral: string;
    warning: string;
    error: string;
  };
  grid: string;
  /** Axis labels and ticks. */
  axis: string;
  /** The axis line itself, where a chart draws one. */
  axisLine: string;
  /** Lines for a chart of up to six measures at once, in order of use. */
  measures: readonly [ChartMeasure, ChartMeasure, ChartMeasure, ChartMeasure, ChartMeasure, ChartMeasure];
  /** The line and the dot that mark the value under the pointer. */
  cursor: string;
  /** The ring around a dot drawn on a line. */
  dotRing: string;
  /** A heatmap's colours, from the lowest value to the highest. */
  heatmap: readonly RgbaColor[];
}

// The same in both themes: green, yellow, orange, red, more opaque as the value rises.
const HEATMAP: ChartPalette["heatmap"] = [
  [0, 255, 0, 160],
  [255, 255, 0, 180],
  [255, 165, 0, 200],
  [255, 0, 0, 255],
];

// The same in both themes.
const MEASURES: ChartPalette["measures"] = [
  { color: "#D1EC71", onColor: "#111827" },
  { color: "#FF7F0E", onColor: "#FFFFFF" },
  { color: "#17BECF", onColor: "#111827" },
  { color: "#2B8CBE", onColor: "#FFFFFF" },
  { color: "#CE2A96", onColor: "#FFFFFF" },
  { color: "#6C60FF", onColor: "#FFFFFF" },
];

const LIGHT: ChartPalette = {
  primary: "#00C5C1",
  primaryStrong: "#00977A",
  primaryMuted: "#E9FBFA",
  series: ["#00977A", "#F59E0B", "#7C3AED", "#16A34A", "#9CA3AF"],
  status: {
    success: "#16A34A",
    info: "#00C5C1",
    neutral: "#9CA3AF",
    warning: "#F59E0B",
    error: "#EF4444",
  },
  grid: "#F3F4F6",
  axis: "#6B7280",
  axisLine: "#655B96",
  measures: MEASURES,
  cursor: "#8C77E9",
  dotRing: "#FFFFFF",
  heatmap: HEATMAP,
};

const DARK: ChartPalette = {
  primary: "#00C5C1",
  primaryStrong: "#33DEDA",
  primaryMuted: "#0B3A3F",
  series: ["#33DEDA", "#FBBF24", "#A78BFA", "#22C55E", "#9CA3AF"],
  status: {
    success: "#22C55E",
    info: "#00C5C1",
    neutral: "#9CA3AF",
    warning: "#FBBF24",
    error: "#F87171",
  },
  grid: "#2A2F3A",
  axis: "#9CA3AF",
  axisLine: "#9CA3AF",
  measures: MEASURES,
  cursor: "#8C77E9",
  dotRing: "#FFFFFF",
  heatmap: HEATMAP,
};

export const getChartPalette = (mode: ThemeMode): ChartPalette => (mode === "dark" ? DARK : LIGHT);

/** The heatmap's colours as a CSS gradient for its legend, low to high in the reading direction. */
export const heatmapGradient = (palette: ChartPalette, direction: "ltr" | "rtl"): string => {
  const stops = palette.heatmap.map(([red, green, blue, alpha]) => `rgba(${red}, ${green}, ${blue}, ${alpha / 255})`);
  return `linear-gradient(to ${direction === "rtl" ? "left" : "right"}, ${stops.join(", ")})`;
};
