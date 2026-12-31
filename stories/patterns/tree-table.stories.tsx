import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { StatusBadge, TreeTable, type DataTableColumn, type TreeTableNode } from "@/design-system";
import { keyboardFocus, readingKeys } from "../keyboard";

interface OrgRow {
  name: string;
  owner: string;
  budget: string;
  status: "success" | "info" | "warning";
  statusLabel: string;
}

const COLUMNS: readonly DataTableColumn<OrgRow>[] = [
  { id: "name", header: "Department", cell: (row) => <span className="font-medium text-fg">{row.name}</span> },
  { id: "owner", header: "Lead", cell: (row) => row.owner },
  { id: "budget", header: "Annual budget", align: "end", cell: (row) => row.budget },
  {
    id: "status",
    header: "Status",
    cell: (row) => (
      <StatusBadge tone={row.status} size="small">
        {row.statusLabel}
      </StatusBadge>
    ),
  },
];

const NODES: readonly TreeTableNode<OrgRow>[] = [
  {
    id: "eng",
    data: { name: "Engineering", owner: "Maya Lin", budget: "$4.2M", status: "success", statusLabel: "On track" },
    children: [
      {
        id: "platform",
        data: {
          name: "Platform Core",
          owner: "Devon Ross",
          budget: "$1.8M",
          status: "success",
          statusLabel: "On track",
        },
        children: [
          {
            id: "design-sys",
            data: {
              name: "Design System",
              owner: "Samira Patel",
              budget: "$620K",
              status: "info",
              statusLabel: "Shipping",
            },
          },
        ],
      },
      {
        id: "ai-infra",
        data: {
          name: "AI Infrastructure",
          owner: "Kenji Sato",
          budget: "$2.4M",
          status: "warning",
          statusLabel: "Scaling",
        },
      },
    ],
  },
  {
    id: "ops",
    data: { name: "Operations", owner: "Elena Novak", budget: "$1.5M", status: "success", statusLabel: "On track" },
  },
];

const meta = {
  title: "Patterns/TreeTable",
  component: TreeTable<OrgRow>,
  args: {
    nodes: NODES,
    columns: COLUMNS,
    defaultExpandedIds: ["eng"],
    selectable: true,
    "aria-label": "Organization departments",
  },
} satisfies Meta<typeof TreeTable<OrgRow>>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Hierarchical tree grid with expandable branches and row selection. */
export const Playground: Story = {};

/** Dense striped table without selection checkboxes. */
export const DenseStriped: Story = {
  args: {
    selectable: false,
    dense: true,
    striped: true,
    defaultExpandedIds: ["eng", "platform"],
  },
};

/** Skeleton loading state. */
export const Loading: Story = {
  args: {
    loading: true,
    loadingRows: 3,
  },
};

/** Empty table state. */
export const Empty: Story = {
  args: {
    nodes: [],
    emptyText: "No departments match your filter.",
  },
};

/** Keyboard focus on the first treegrid row. */
export const Keyboard: Story = { ...keyboardFocus("tbody tr") };

/** Expands nested branches via button and RTL-aware arrow keys, and selects rows. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render(args) {
    const [selected, setSelected] = useState<string[]>([]);
    return (
      <div className="flex flex-col gap-2">
        <TreeTable {...args} selectedIds={selected} onSelectedIdsChange={setSelected} />
        <span className="text-caption text-fg-secondary">Selected: {selected.length}</span>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("Platform Core")).toBeVisible();
    await expect(canvas.queryByText("Design System")).toBeNull();

    const platformRow = canvas.getByText("Platform Core").closest("tr");
    if (!platformRow) throw new Error("Missing Platform Core row");
    platformRow.focus();
    await userEvent.keyboard(readingKeys().next);
    await expect(canvas.getByText("Design System")).toBeVisible();

    const checkboxes = canvas.getAllByRole("checkbox");
    await userEvent.click(checkboxes[1]!);
    await expect(canvas.getByText("Selected: 1")).toBeVisible();
  },
};
