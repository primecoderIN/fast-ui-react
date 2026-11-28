import { useState } from "react";
import { Bell, Check, Keyboard, Palette, SlidersHorizontal, Sparkles } from "lucide-react";
import {
  Alert,
  Avatar,
  Button,
  Card,
  CodeSnippet,
  DataTable,
  Dialog,
  IconTile,
  Kbd,
  ProgressBar,
  Rating,
  SegmentedControl,
  SelectField,
  Slider,
  StatusBadge,
  SwitchField,
  Tabs,
  Tag,
  TextField,
  useAppToast,
  type DataTableColumn,
  type DataTableSort,
  type StatusTone,
  type TextDirection,
  type ThemeMode,
} from "@/design-system";
import { AreaChart } from "@/design-system/charts";
import { BRAND_PRESETS, PLAYGROUND_CHART_DATA, type BrandPreset } from "./data";

interface ReleaseRow {
  id: string;
  tenant: string;
  owner: string;
  components: number;
  status: string;
  tone: StatusTone;
}

const RELEASE_ROWS: readonly ReleaseRow[] = [
  { id: "acme", tenant: "Acme Billing", owner: "Maya Lin", components: 48, status: "Active", tone: "success" },
  { id: "north", tenant: "Northwind Ops", owner: "Omar Farouk", components: 36, status: "In review", tone: "info" },
  { id: "sol", tenant: "Solstice CRM", owner: "Priya Nair", components: 62, status: "Pending", tone: "pending" },
  { id: "kestrel", tenant: "Kestrel Risk", owner: "Lucas Meyer", components: 29, status: "Alert", tone: "warning" },
];

const ROLE_OPTIONS = [
  { value: "admin", label: "Platform Admin" },
  { value: "design", label: "Design Systems Lead" },
  { value: "frontend", label: "Frontend Engineer" },
] as const;

const COPY_LABELS = { copy: "Copy snippet", copied: "Copied" } as const;

export interface PlaygroundProps {
  themeMode: ThemeMode;
  onThemeModeChange: (mode: ThemeMode) => void;
  direction: TextDirection;
  onDirectionChange: (dir: TextDirection) => void;
  brand: BrandPreset;
  onBrandChange: (preset: BrandPreset) => void;
}

export function Playground({
  themeMode,
  onThemeModeChange,
  direction,
  onDirectionChange,
  brand,
  onBrandChange,
}: PlaygroundProps) {
  const toast = useAppToast();

  // Interactive form controls state
  const [workspaceName, setWorkspaceName] = useState("fast-ui-dashboard");
  const [role, setRole] = useState("design");
  const [strictA11y, setStrictA11y] = useState(true);
  const [density, setDensity] = useState(72);
  const [rating, setRating] = useState(5);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Interactive tabs & table sort state
  const [showcaseTab, setShowcaseTab] = useState("alerts");
  const [sort, setSort] = useState<DataTableSort>({ columnId: "components", direction: "descending" });

  const sortedRows = RELEASE_ROWS.toSorted((a, b) => {
    const factor = sort.direction === "ascending" ? 1 : -1;
    if (sort.columnId === "components") return (a.components - b.components) * factor;
    return a.tenant.localeCompare(b.tenant) * factor;
  });

  const handleSortChange = (columnId: string) => {
    setSort((prev) =>
      prev.columnId === columnId
        ? { columnId, direction: prev.direction === "ascending" ? "descending" : "ascending" }
        : { columnId, direction: "ascending" },
    );
  };

  const columns: readonly DataTableColumn<ReleaseRow>[] = [
    {
      id: "tenant",
      header: "Tenant",
      sortable: true,
      cell: (row) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={row.owner} size={30} tone="soft" />
          <div className="min-w-0">
            <div className="truncate font-semibold text-fg">{row.tenant}</div>
            <div className="truncate text-tiny text-fg-tertiary">{row.owner}</div>
          </div>
        </div>
      ),
    },
    {
      id: "components",
      header: "Screens",
      sortable: true,
      align: "end",
      cell: (row) => <span className="font-semibold tabular-nums">{row.components}</span>,
    },
    {
      id: "status",
      header: "Status",
      align: "end",
      cell: (row) => (
        <StatusBadge tone={row.tone} size="small" dot>
          {row.status}
        </StatusBadge>
      ),
    },
  ];

  const trimmedName = workspaceName.trim();
  const nameError = trimmedName.length < 3 ? "Use at least 3 characters." : undefined;
  const nameSuccess = nameError ? undefined : "Valid workspace identifier";

  return (
    <div className="flex flex-col gap-5">
      {/* Live theme, direction, and tenant branding bar */}
      <Card padding="medium" className="gap-4 bg-surface shadow-card">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <IconTile icon={<Palette />} tone="brand" size="medium" />
            <div>
              <h3 className="text-body font-semibold text-fg">Live Runtime Controls</h3>
              <p className="text-caption text-fg-secondary">
                Every switch updates the entire page through{" "}
                <code className="font-mono text-fg">DesignSystemProvider</code> — no rebuild.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <SegmentedControl
              aria-label="Color theme"
              value={themeMode}
              onValueChange={(next) => {
                onThemeModeChange(next === "dark" ? "dark" : "light");
              }}
              items={[
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
            />
            <SegmentedControl
              aria-label="Text direction"
              value={direction}
              onValueChange={(next) => {
                onDirectionChange(next === "rtl" ? "rtl" : "ltr");
              }}
              items={[
                { value: "ltr", label: "LTR" },
                { value: "rtl", label: "RTL" },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-line-subtle pt-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Tenant brand presets">
            <span className="me-1 text-caption font-semibold text-fg-secondary">Tenant brand:</span>
            {BRAND_PRESETS.map((preset) => {
              const active = preset.id === brand.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onBrandChange(preset);
                  }}
                  className={
                    active
                      ? "inline-flex items-center gap-2 rounded-pill border border-primary bg-primary-light px-3 py-1.5 text-caption font-semibold text-primary-text transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                      : "inline-flex items-center gap-2 rounded-pill border border-line bg-surface px-3 py-1.5 text-caption font-medium text-fg-body transition-colors duration-150 hover:border-line-strong hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                  }
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex size-3.5 items-center justify-center rounded-full"
                    style={{ backgroundColor: preset.swatch }}
                  >
                    {active ? (
                      <Check className="size-2.5" style={{ color: preset.branding?.onPrimary ?? "#111827" }} />
                    ) : null}
                  </span>
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="min-w-0">
            <CodeSnippet code={brand.snippet} language="tsx" labels={COPY_LABELS} />
          </div>
        </div>
      </Card>

      {/* Interactive showcase grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Column 1: Form & Overlay controls */}
        <Card padding="large" className="min-w-0 gap-4 shadow-card lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <IconTile icon={<SlidersHorizontal />} tone="brand" size="small" />
              <h3 className="text-body font-semibold text-fg">Forms, Sliders &amp; Overlays</h3>
            </div>
            <Tag tone="brand" size="small" strong>
              Interactive
            </Tag>
          </div>

          <TextField
            label="Workspace slug"
            value={workspaceName}
            onValueChange={setWorkspaceName}
            placeholder="my-design-system"
            errorMessage={nameError}
            successMessage={nameSuccess}
            hint="Try clearing to under 3 characters to preview inline validation."
          />

          <SelectField label="Primary role" value={role} onValueChange={setRole} options={ROLE_OPTIONS} />

          <div className="rounded-md border border-line-subtle bg-faint px-3.5 py-2.5">
            <SwitchField
              label="Enforce WCAG AA contrast & axe checks"
              checked={strictA11y}
              onCheckedChange={setStrictA11y}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-caption">
              <span className="font-semibold text-fg-body">Rollout percentage</span>
              <span className="font-mono font-semibold text-primary-text tabular-nums">{density}%</span>
            </div>
            <Slider
              aria-label="Rollout percentage"
              value={density}
              onValueChange={setDensity}
              min={0}
              max={100}
              step={1}
            />
          </div>

          <div className="flex items-center justify-between gap-3 rounded-md border border-line-subtle bg-faint px-3.5 py-2.5">
            <span className="text-caption font-semibold text-fg-body">Developer experience</span>
            <Rating
              aria-label="Developer experience rating"
              value={rating}
              onValueChange={setRating}
              getValueLabel={(v, max) => `${String(v)} of ${String(max)} stars`}
            />
          </div>

          <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-2">
            <Button
              variant="primary"
              size="medium"
              icon={<Bell />}
              onClick={() => {
                toast.success(
                  `Saved "${trimmedName || "workspace"}" with ${brand.label} branding (${String(density)}%).`,
                  { tone: "brand" },
                );
              }}
            >
              Trigger Toast
            </Button>
            <Button
              variant="secondary"
              size="medium"
              onClick={() => {
                setDialogOpen(true);
              }}
            >
              Open Dialog
            </Button>
          </div>
        </Card>

        {/* Column 2: Charts + DataTable + Tabs */}
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
          <Card padding="large" className="min-w-0 gap-4 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <IconTile icon={<Sparkles />} tone="sky" size="small" />
                <div>
                  <h3 className="text-body font-semibold text-fg">Theme-Reactive Charts &amp; Tables</h3>
                  <p className="text-caption text-fg-secondary">
                    Series 1 follows <code className="font-mono text-fg">--fast-primary-large</code>; screen readers
                    receive the data table.
                  </p>
                </div>
              </div>
              <Tag tone="neutral" size="small">
                /charts + DataTable
              </Tag>
            </div>

            <AreaChart
              aria-label="Monthly active screens and deployments"
              data={PLAYGROUND_CHART_DATA}
              xKey="month"
              xLabel="Month"
              height={188}
              series={[
                { key: "active", label: "Active screens" },
                { key: "deployments", label: "Deployments" },
              ]}
            />

            <div className="overflow-x-auto rounded-md border border-line">
              <DataTable
                aria-label="Sample multi-tenant rollout table"
                columns={columns}
                rows={sortedRows}
                getRowId={(row) => row.id}
                sort={sort}
                onSortChange={handleSortChange}
              />
            </div>
          </Card>

          <Card padding="medium" className="min-w-0 gap-3 shadow-card">
            <Tabs
              aria-label="Component preview tabs"
              className="overflow-x-auto"
              value={showcaseTab}
              onValueChange={setShowcaseTab}
              items={[
                { value: "alerts", label: "Semantic Alerts" },
                { value: "buttons", label: "Button Variants" },
                { value: "keyboard", label: "Keyboard & Loading", icon: <Keyboard /> },
              ]}
              panelClassName="pt-3.5"
            >
              {showcaseTab === "alerts" ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Alert
                    tone="success"
                    title="Zero runtime CSS-in-JS"
                    description="Static stylesheet with instant dark mode and tenant tokens."
                  />
                  <Alert
                    tone="info"
                    title="Logical RTL layout"
                    description="Flip LTR/RTL above to see spacing, icons, and tables mirror."
                  />
                </div>
              ) : null}

              {showcaseTab === "buttons" ? (
                <div className="flex flex-wrap items-center gap-2.5 py-1">
                  <Button variant="primary" size="small">
                    Primary
                  </Button>
                  <Button variant="secondary" size="small">
                    Secondary
                  </Button>
                  <Button variant="outline" size="small">
                    Outline
                  </Button>
                  <Button variant="subtle" size="small">
                    Subtle
                  </Button>
                  <Button variant="tertiary" size="small">
                    Tertiary
                  </Button>
                  <Button variant="destructive" size="small">
                    Destructive
                  </Button>
                  <Button variant="secondary" size="small" isLoading>
                    Loading
                  </Button>
                </div>
              ) : null}

              {showcaseTab === "keyboard" ? (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-caption text-fg-secondary">
                    <span className="inline-flex items-center gap-1.5">
                      <Kbd>Tab</Kbd> Move focus
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Kbd>←</Kbd> <Kbd>→</Kbd> Switch tabs &amp; radios
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Kbd>Esc</Kbd> Close overlays
                    </span>
                  </div>
                  <ProgressBar label="Example indeterminate progress indicator" valueText="Loading components" />
                </div>
              ) : null}
            </Tabs>
          </Card>
        </div>
      </div>

      {/* Interactive Dialog demo */}
      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        size="narrow"
        eyebrow="BASE UI OVERLAY"
        title="Accessible Modal Dialog"
        description="Focus-trapped, Escape-dismissible, and rendered in a themed portal."
        closeLabel="Close dialog"
        icon={<Sparkles />}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setDialogOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setDialogOpen(false);
                toast.info("Dialog confirmed — focus returned to trigger button.", { tone: "brand" });
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-body text-fg-body">
          Dialogs automatically follow the active <strong>{themeMode}</strong> theme,{" "}
          <strong>{direction.toUpperCase()}</strong> direction, and <strong>{brand.label}</strong> brand tokens — even
          when rendered in a top-level portal outside the React tree.
        </p>
      </Dialog>
    </div>
  );
}
