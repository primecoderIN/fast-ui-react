import { useState } from "react";
import { Folder, FileText, Layers, Sparkles, TrendingUp, Users } from "lucide-react";
import {
  Avatar,
  Card,
  Carousel,
  CodeSnippet,
  DataTable,
  DescriptionList,
  Kbd,
  List,
  QRCode,
  Stat,
  StatGroup,
  StatusBadge,
  SwitchField,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeaderCell,
  TableRow,
  Timeline,
  TransferList,
  TreeView,
  type DataTableColumn,
  type DataTableSort,
  type StatusTone,
} from "@/design-system";
import { DemoCard } from "../DemoCard";
import { TRANSFER_ITEMS, TRANSFER_LABELS } from "../demo-data";

interface OrderRow {
  id: string;
  customer: string;
  amount: number;
  status: string;
  tone: StatusTone;
  notes: string;
}

const ORDERS: readonly OrderRow[] = [
  {
    id: "INV-2041",
    customer: "Northwind Ltd",
    amount: 1420,
    status: "Paid",
    tone: "success",
    notes: "Settled via SEPA.",
  },
  {
    id: "INV-2042",
    customer: "Contoso Studio",
    amount: 840,
    status: "Pending",
    tone: "pending",
    notes: "Net-30 due Friday.",
  },
  {
    id: "INV-2043",
    customer: "Fabrikam Co",
    amount: 2190,
    status: "Overdue",
    tone: "error",
    notes: "Reminder emailed.",
  },
];

export function DataTablesListsSection() {
  const [dense, setDense] = useState(false);
  const [striped, setStriped] = useState(true);
  const [sort, setSort] = useState<DataTableSort>({ columnId: "amount", direction: "descending" });
  const [selectedRows, setSelectedRows] = useState<ReadonlySet<string | number>>(() => new Set(["INV-2041"]));
  const [expandedRows, setExpandedRows] = useState<ReadonlySet<string>>(() => new Set());
  const [listChoice, setListChoice] = useState<string[]>(["item-1"]);
  const [treeSelected, setTreeSelected] = useState<string | null>("tokens");
  const [granted, setGranted] = useState<string[]>(["read", "export"]);

  const sortedOrders = ORDERS.toSorted((a, b) => {
    const dir = sort.direction === "ascending" ? 1 : -1;
    if (sort.columnId === "amount") return (a.amount - b.amount) * dir;
    return a.customer.localeCompare(b.customer) * dir;
  });

  const dataColumns: readonly DataTableColumn<OrderRow>[] = [
    {
      id: "customer",
      header: "Customer",
      sortable: true,
      cell: (row) => <span className="font-semibold text-fg">{row.customer}</span>,
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => (
        <StatusBadge tone={row.tone} size="small" dot>
          {row.status}
        </StatusBadge>
      ),
    },
    {
      id: "amount",
      header: "Amount",
      sortable: true,
      align: "end",
      cell: (row) => <span className="tabular-nums">${row.amount.toLocaleString("en-US")}.00</span>,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <DemoCard
        title="Semantic Table Primitives"
        description="Plain token-styled HTML table primitives with dense, striped, selected row, and footer bands."
        components={[
          "Table",
          "TableHead",
          "TableBody",
          "TableFooter",
          "TableRow",
          "TableHeaderCell",
          "TableCell",
          "TableCaption",
        ]}
        docsId="components-table--docs"
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-4">
            <SwitchField label="Dense" checked={dense} onCheckedChange={setDense} />
            <SwitchField label="Striped" checked={striped} onCheckedChange={setStriped} />
          </div>
          <Table dense={dense} striped={striped}>
            <TableCaption>Q4 Invoices</TableCaption>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Invoice</TableHeaderCell>
                <TableHeaderCell>Customer</TableHeaderCell>
                <TableHeaderCell align="end">Amount</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ORDERS.map((order, idx) => (
                <TableRow key={order.id} selected={idx === 0}>
                  <TableCell className="font-medium text-fg">{order.id}</TableCell>
                  <TableCell>{order.customer}</TableCell>
                  <TableCell align="end" className="tabular-nums">
                    ${order.amount.toLocaleString("en-US")}.00
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={2}>Total</TableCell>
                <TableCell align="end" className="tabular-nums">
                  $4,450.00
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      </DemoCard>

      <DemoCard
        title="DataTable (Sort, Selection & Expansion)"
        description="Interactive business table with column sorting, multi-row checkboxes, and expandable detail rows."
        components={["DataTable"]}
        docsId="patterns-datatable--docs"
      >
        <div className="overflow-x-auto rounded-md border border-line">
          <DataTable
            aria-label="Interactive orders table"
            columns={dataColumns}
            rows={sortedOrders}
            getRowId={(row) => row.id}
            sort={sort}
            onSortChange={(col) =>
              setSort((prev) =>
                prev.columnId === col
                  ? { columnId: col, direction: prev.direction === "ascending" ? "descending" : "ascending" }
                  : { columnId: col, direction: "ascending" },
              )
            }
            selection={{
              selectedIds: selectedRows,
              onSelectionChange: setSelectedRows,
              labels: {
                selectAll: "Select all orders",
                selectRow: (row) => `Select ${row.customer}`,
              },
            }}
            expansion={{
              isExpanded: (row) => expandedRows.has(row.id),
              onExpandedChange: (row, open) => {
                setExpandedRows((prev) => {
                  const next = new Set(prev);
                  if (open) next.add(row.id);
                  else next.delete(row.id);
                  return next;
                });
              },
              toggleLabel: (row) => `Details of ${row.id}`,
              render: (row) => <p className="m-0 text-caption text-fg-secondary">{row.notes}</p>,
            }}
          />
        </div>
      </DemoCard>

      <DemoCard
        title="Card, Stat & StatGroup"
        description="Standard, info, and action cards alongside KPI stats grouped in a responsive strip."
        components={["Card", "Stat", "StatGroup"]}
        docsId="patterns-stat--docs"
        span={2}
      >
        <div className="flex flex-col gap-4">
          <StatGroup aria-label="Sample KPIs" variant="strip">
            <Stat
              label="Monthly revenue"
              value="$84,210"
              trend={{ direction: "up", text: "+14.2%", sentiment: "positive" }}
              icon={<TrendingUp />}
            />
            <Stat label="Active tenants" value="1,284" description="Across 4 regions" icon={<Users />} tone="sky" />
            <Stat label="Components" value="163" description="All 5 entries" icon={<Layers />} tone="brand" />
          </StatGroup>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <Card variant="standard" padding="medium">
              <strong className="text-body-sm text-fg">Standard Card</strong>
              <span className="text-caption text-fg-secondary">Default surface with crisp hairline border.</span>
            </Card>
            <Card variant="info" padding="medium">
              <strong className="text-body-sm">Info Card</strong>
              <span className="text-caption">Pale brand tint for highlighted inline guidance.</span>
            </Card>
            <Card variant="action" padding="medium">
              <strong className="text-body-sm">Action Card</strong>
              <span className="text-caption opacity-90">Primary brand fill for featured calls to action.</span>
            </Card>
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="List & TreeView"
        description="Selectable lists with leading avatars/badges and keyboard-navigable folder trees."
        components={["List", "TreeView"]}
        docsId="patterns-treeview--docs"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="overflow-hidden rounded-lg border border-line">
            <List
              aria-label="Team members"
              selection="single"
              value={listChoice}
              onValueChange={setListChoice}
              items={[
                {
                  id: "item-1",
                  primary: "Ada Lovelace",
                  secondary: "Lead Architect",
                  leading: <Avatar name="Ada Lovelace" size={32} tone="soft" />,
                },
                {
                  id: "item-2",
                  primary: "Grace Hopper",
                  secondary: "Systems",
                  leading: <Avatar name="Grace Hopper" size={32} tone="soft" />,
                },
                {
                  id: "item-3",
                  primary: "Maya Lin",
                  secondary: "Design",
                  leading: <Avatar name="Maya Lin" size={32} tone="soft" />,
                },
              ]}
            />
          </div>
          <div className="rounded-lg border border-line p-2">
            <TreeView
              aria-label="Design system files"
              selected={treeSelected}
              onSelectedChange={setTreeSelected}
              defaultExpanded={["src", "styles"]}
              items={[
                {
                  id: "src",
                  label: "src",
                  icon: <Folder />,
                  children: [
                    {
                      id: "styles",
                      label: "styles",
                      icon: <Folder />,
                      children: [
                        { id: "tokens", label: "tokens.css", icon: <FileText /> },
                        { id: "theme", label: "theme.css", icon: <FileText /> },
                      ],
                    },
                    { id: "index", label: "index.ts", icon: <FileText /> },
                  ],
                },
              ]}
            />
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="DescriptionList & Timeline"
        description="Structured key-value metadata pairs and chronological activity timelines."
        components={["DescriptionList", "Timeline"]}
        docsId="patterns-timeline--docs"
      >
        <div className="flex flex-col gap-5">
          <DescriptionList
            layout="horizontal"
            items={[
              { term: "Package", description: "@primecoderin/fast-ui-react" },
              { term: "Version", description: "1.1.0 (ESM + React 19)" },
              { term: "Accessibility", description: "WCAG AA tokens + Light/Dark/RTL axe" },
            ]}
          />
          <Timeline
            aria-label="Release milestones"
            events={[
              {
                id: "e1",
                title: "Phase 8 shipped",
                description: "10 input families + 6 /forms fields.",
                time: "Today",
                tone: "success",
              },
              {
                id: "e2",
                title: "Phase 7 shipped",
                description: "Table, ProgressCircle, Popconfirm, Result & more.",
                time: "Earlier",
                tone: "info",
              },
              {
                id: "e3",
                title: "v1.0.0 released",
                description: "First stable npm publish.",
                time: "Nov 28",
                tone: "neutral",
              },
            ]}
          />
        </div>
      </DemoCard>

      <DemoCard
        title="TransferList & Carousel"
        description="Dual-list permission mover and scroll-snapping slide carousel."
        components={["TransferList", "Carousel"]}
        docsId="patterns-transferlist--docs"
      >
        <div className="flex flex-col gap-5">
          <TransferList
            aria-label="Workspace permissions"
            items={TRANSFER_ITEMS}
            value={granted}
            onValueChange={setGranted}
            labels={TRANSFER_LABELS}
            listHeight={150}
          />
          <Carousel
            aria-label="Feature highlights"
            labels={{
              previous: "Previous slide",
              next: "Next slide",
              slide: (idx, total) => `Slide ${String(idx)} of ${String(total)}`,
              goToSlide: (idx) => `Go to slide ${String(idx)}`,
            }}
          >
            {[
              { title: "Zero CSS-in-JS", copy: "Static Tailwind 4 stylesheet with CSS custom properties." },
              { title: "Runtime Tenant Branding", copy: "Re-theme primary, tints, and chart colours live." },
              { title: "AI & MCP Native", copy: "Ships llms.txt and an offline MCP catalogue server." },
            ].map((slide) => (
              <div key={slide.title} className="rounded-lg border border-line bg-faint p-5">
                <div className="flex items-center gap-2 text-body-sm font-semibold text-fg">
                  <Sparkles className="size-4 text-primary-text" aria-hidden="true" />
                  {slide.title}
                </div>
                <p className="m-0 mt-1 text-caption text-fg-secondary">{slide.copy}</p>
              </div>
            ))}
          </Carousel>
        </div>
      </DemoCard>

      <DemoCard
        title="QRCode, CodeSnippet & Kbd"
        description="Pure SVG QR code generator, copyable code block, and semantic keyboard keycaps."
        components={["QRCode", "CodeSnippet", "Kbd"]}
        docsId="patterns-qrcode--docs"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <QRCode
              value="https://primecoderin.github.io/fast-ui-react/"
              aria-label="QR code to fast-ui-react docs"
              size={112}
            />
            <div className="flex flex-col gap-2">
              <span className="text-caption font-semibold text-fg-body">Keyboard shortcuts</span>
              <div className="flex flex-wrap items-center gap-2 text-caption text-fg-secondary">
                <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> Command palette
              </div>
              <div className="flex flex-wrap items-center gap-2 text-caption text-fg-secondary">
                <Kbd>Esc</Kbd> Dismiss overlay
              </div>
            </div>
          </div>
          <CodeSnippet
            code={`import { Button, QRCode } from "@primecoderin/fast-ui-react";`}
            language="tsx"
            labels={{ copy: "Copy import", copied: "Copied" }}
          />
        </div>
      </DemoCard>
    </div>
  );
}
