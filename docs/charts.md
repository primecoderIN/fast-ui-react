# Charts

The charts come from their own entry, `@primecoderin/fast-ui-react/charts`, so an app that draws none never loads
`recharts` (an optional peer, like `react-hook-form`):

```bash
npm install recharts
```

```tsx
import { BarChart, DonutChart, GaugeChart, LineChart, Sparkline } from "@primecoderin/fast-ui-react/charts";

const data = [
  { month: "Jan", orders: 120, returns: 12 },
  { month: "Feb", orders: 150, returns: 18 },
];

<LineChart
  aria-label="Orders and returns per month"
  data={data}
  xKey="month"
  xLabel="Month"
  series={[
    { key: "orders", label: "Orders" },
    { key: "returns", label: "Returns" },
  ]}
/>;
```

| Chart        | For                                                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `LineChart`  | a trend over time, a few measures side by side                                                                                 |
| `AreaChart`  | a volume over time; `stacked` for how a total divides into parts                                                               |
| `BarChart`   | a comparison between categories; `stacked` for parts of each total                                                             |
| `DonutChart` | how a whole splits into five parts or fewer                                                                                    |
| `GaugeChart` | one value in a range (load, quota used, a score); `bands` turn it green, amber, red as it climbs (a plain SVG, `role="meter"`) |
| `Sparkline`  | a tiny trend, with no axes, in a card or a table row (a plain SVG, not Recharts)                                               |

- **SVG, themed.** The charts draw SVG, so they read CSS variables: the series take the `--fast-chart-1` to
  `--fast-chart-5` tokens in order (the first follows the primary colour, so a tenant's branding reaches the
  charts), and the grid and axis take `--fast-chart-grid` and `--fast-chart-axis`. Each series may set its own
  `color`, any CSS colour or variable. `getChartPalette` stays for libraries that draw to a canvas.
- **A table for a screen reader.** The drawing is hidden from assistive technology and the same numbers are given
  as a table named by `aria-label`. `series[].label`, `xLabel` and the number formats come from the app, so the
  charts hold no text of their own. A `Sparkline` is an image named by its `aria-label`; say the trend in words.
- **Always left to right.** The plot reads left to right on a right-to-left page too, as an axis of numbers or
  dates does; the legend and the page around it follow the page's direction.
- **Series that differ by more than colour.** Line and area series after the first are dashed or dotted, and the
  legend shows the same; bars differ by colour and position only.
- **Gauge value.** `aria-valuenow` stays within the gauge's min and max; `aria-valuetext` says the value as written.
- **Fonts.** The charts measure their axes again when the font changes (a theme, the right-to-left font, a web font
  that finishes loading).
- **Motion.** The charts grow in over 400 ms, and draw at once for a visitor who asks for less motion.
- **Numbers.** `formatValue` and `formatX` write the axis, the tooltip and the table: `` (n) => `${n} kr` ``.
- **Size.** The chart fills the width of its container, and `height` (default 240) sets the plot's height; give
  the container a width.
