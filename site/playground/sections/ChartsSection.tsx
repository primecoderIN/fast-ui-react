import { useState } from "react";
import { Button } from "@/design-system";
import { AreaChart, BarChart, DonutChart, GaugeChart, LineChart, Sparkline } from "@/design-system/charts";
import { DemoCard } from "../DemoCard";

const MONTHLY = [
  { month: "Jan", revenue: 42, target: 36 },
  { month: "Feb", revenue: 54, target: 42 },
  { month: "Mar", revenue: 61, target: 48 },
  { month: "Apr", revenue: 74, target: 58 },
  { month: "May", revenue: 88, target: 66 },
  { month: "Jun", revenue: 102, target: 76 },
] as const;

const SLICES = [
  { id: "forms", label: "Forms & Inputs", value: 48 },
  { id: "display", label: "Feedback & Display", value: 44 },
  { id: "layout", label: "Layout & Nav", value: 38 },
  { id: "overlays", label: "Overlays & Menus", value: 27 },
  { id: "charts", label: "Charts & Editor", value: 8 },
] as const;

export function ChartsSection() {
  const [gauge, setGauge] = useState(78);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <DemoCard
        title="LineChart"
        description="Theme-reactive multi-series line chart with accessible screen-reader data table."
        components={["LineChart"]}
        entry="/charts"
        docsId="patterns-charts-linechart--docs"
      >
        <LineChart
          aria-label="Monthly revenue versus target"
          data={MONTHLY}
          xKey="month"
          xLabel="Month"
          height={210}
          showDots
          series={[
            { key: "revenue", label: "Revenue ($k)" },
            { key: "target", label: "Target ($k)" },
          ]}
        />
      </DemoCard>

      <DemoCard
        title="AreaChart"
        description="Filled area chart whose primary series tracks runtime tenant branding."
        components={["AreaChart"]}
        entry="/charts"
        docsId="patterns-charts-areachart--docs"
      >
        <AreaChart
          aria-label="Monthly adoption growth"
          data={MONTHLY}
          xKey="month"
          xLabel="Month"
          height={210}
          series={[
            { key: "revenue", label: "Active teams" },
            { key: "target", label: "New signups" },
          ]}
        />
      </DemoCard>

      <DemoCard
        title="BarChart"
        description="Grouped or stacked columns styled from --fast-chart-* CSS variables."
        components={["BarChart"]}
        entry="/charts"
        docsId="patterns-charts-barchart--docs"
      >
        <BarChart
          aria-label="Quarterly deliveries by category"
          data={MONTHLY}
          xKey="month"
          xLabel="Month"
          height={210}
          series={[
            { key: "revenue", label: "Shipped" },
            { key: "target", label: "Planned" },
          ]}
        />
      </DemoCard>

      <DemoCard
        title="DonutChart"
        description="Proportional breakdown ring with centred summary label and legend."
        components={["DonutChart"]}
        entry="/charts"
        docsId="patterns-charts-donutchart--docs"
      >
        <DonutChart
          aria-label="Components by category"
          slices={SLICES}
          nameLabel="Category"
          valueLabel="Components"
          centerLabel={
            <div className="text-center">
              <div className="text-h3 font-bold text-fg tabular-nums">163</div>
              <div className="text-micro text-fg-secondary">Total</div>
            </div>
          }
        />
      </DemoCard>

      <DemoCard
        title="GaugeChart & Sparkline"
        description="Semantic meter gauge with colour bands and compact inline sparklines."
        components={["GaugeChart", "Sparkline"]}
        entry="/charts"
        docsId="patterns-charts-gaugechart--docs"
        span={2}
      >
        <div className="flex flex-wrap items-center justify-around gap-8">
          <div className="flex flex-col items-center gap-3">
            <GaugeChart
              aria-label="System health score"
              value={gauge}
              min={0}
              max={100}
              showRange
              formatValue={(v) => `${String(v)}%`}
              label="Health score"
            />
            <div className="flex gap-2">
              <Button variant="secondary" size="small" onClick={() => setGauge((v) => Math.max(0, v - 12))}>
                -12%
              </Button>
              <Button variant="secondary" size="small" onClick={() => setGauge((v) => Math.min(100, v + 12))}>
                +12%
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <span className="w-24 text-caption font-semibold text-fg-secondary">Line trend</span>
              <Sparkline
                aria-label="Weekly traffic trend"
                values={[18, 24, 21, 35, 32, 48, 54, 62]}
                variant="line"
                width={160}
                height={38}
              />
            </div>
            <div className="flex items-center gap-4">
              <span className="w-24 text-caption font-semibold text-fg-secondary">Area trend</span>
              <Sparkline
                aria-label="Conversion rate trend"
                values={[42, 38, 45, 51, 49, 64, 70, 76]}
                variant="area"
                width={160}
                height={38}
              />
            </div>
          </div>
        </div>
      </DemoCard>
    </div>
  );
}
