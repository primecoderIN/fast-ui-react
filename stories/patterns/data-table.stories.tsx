import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { FolderKanban } from "lucide-react";
import {
  StatusBadge,
  Card,
  type StatusTone,
  DataTable,
  type DataTableColumn,
  type DataTableSort,
  EmptyState,
} from "@/design-system";

interface Project {
  id: string;
  name: string;
  owner: string;
  status: string;
  tone: StatusTone;
  tasks: number;
}

const PROJECTS: readonly Project[] = [
  { id: "PRJ-101", name: "Website redesign", owner: "Jane Doe", status: "Active", tone: "success", tasks: 14 },
  { id: "PRJ-102", name: "Mobile app", owner: "John Smith", status: "In progress", tone: "info", tasks: 32 },
  { id: "PRJ-103", name: "Data migration", owner: "Alex Lee", status: "Failed", tone: "error", tasks: 7 },
  { id: "PRJ-104", name: "Brand refresh", owner: "Sam Park", status: "Inactive", tone: "neutral", tasks: 0 },
];

const COLUMNS: readonly DataTableColumn<Project>[] = [
  { id: "name", header: "Name", cell: (project) => project.name, sortable: true, width: "34%" },
  { id: "owner", header: "Owner", cell: (project) => project.owner, sortable: true },
  {
    id: "status",
    header: "Status",
    cell: (project) => (
      <StatusBadge tone={project.tone} size="small">
        {project.status}
      </StatusBadge>
    ),
  },
  { id: "tasks", header: "Tasks", cell: (project) => project.tasks, align: "end" },
];

const sortRows = (rows: readonly Project[], sort: DataTableSort | undefined) => {
  if (!sort) return rows;
  const key = sort.columnId as "name" | "owner";
  const sorted = rows.toSorted((a, b) => a[key].localeCompare(b[key]));
  return sort.direction === "ascending" ? sorted : sorted.toReversed();
};

/** The rows' names (their first cell), top to bottom. */
const rowNames = (table: HTMLElement) =>
  within(table)
    .getAllByRole("row")
    .slice(1)
    .map((row) => row.querySelector("td")?.textContent);

// A table in a Card with no padding, as a list page shows it. The stories keep the sort, the selection and
// the open rows, which DataTable leaves to its caller.
const meta = {
  title: "Patterns/DataTable",
  component: DataTable<Project>,
  args: {
    columns: COLUMNS,
    rows: PROJECTS,
    getRowId: (project) => project.id,
    "aria-label": "Projects",
    onSortChange: fn(),
  },
  render: function Render({ onSortChange, ...args }) {
    const [sort, setSort] = useState<DataTableSort | undefined>(undefined);
    return (
      <Card padding="none">
        <DataTable
          {...args}
          rows={sortRows(args.rows, sort)}
          {...(sort ? { sort } : {})}
          onSortChange={(columnId) => {
            setSort((current) => ({
              columnId,
              direction:
                current?.columnId === columnId && current.direction === "ascending" ? "descending" : "ascending",
            }));
            onSortChange?.(columnId);
          }}
        />
      </Card>
    );
  },
} satisfies Meta<typeof DataTable<Project>>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Columns with `sortable` have a header button and `aria-sort`; the caller sorts the rows. Numbers sit at the
 * end of their cell (`align: "end"`).
 */
export const Playground: Story = {};

/**
 * `selection` adds a checkbox column. The header box selects or clears every row and shows the mixed state
 * while only some are selected; a selected row has `aria-selected`.
 */
export const Selection: Story = {
  args: { onRowActivate: fn() },
  render: function Render(args) {
    const [selectedIds, setSelectedIds] = useState<ReadonlySet<string | number>>(new Set());
    return (
      <Card padding="none">
        <DataTable
          {...args}
          selection={{
            selectedIds,
            onSelectionChange: setSelectedIds,
            labels: { selectAll: "Select all projects", selectRow: (project) => `Select ${project.name}` },
          }}
        />
      </Card>
    );
  },
};

/**
 * `expansion` gives each row a disclosure button at the start of its first cell, named by `toggleLabel` and
 * saying whether it is open; a click elsewhere in the row opens or closes it too. The caller keeps the open rows.
 */
export const Expandable: Story = {
  render: function Render(args) {
    const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set());
    return (
      <Card padding="none">
        <DataTable
          {...args}
          expansion={{
            onExpandedChange: (project, expanded) => {
              setOpenIds((current) => {
                const next = new Set(current);
                if (expanded) next.add(project.id);
                else next.delete(project.id);
                return next;
              });
            },
            toggleLabel: (project) => `Details of ${project.name}`,
            isExpanded: (project) => openIds.has(project.id),
            render: (project) => (
              <p className="m-0 text-body-sm text-fg-secondary">
                {project.name}: {project.tasks} tasks, owned by {project.owner}.
              </p>
            ),
          }}
        />
      </Card>
    );
  },
};

/** `isLoading` shows placeholder rows and marks the table busy. */
export const Loading: Story = {
  args: { isLoading: true, loadingRows: 3 },
};

/** With no rows, `emptyState` shows under the header. */
export const Empty: Story = {
  args: {
    rows: [],
    emptyState: (
      <EmptyState
        variant="inline"
        icon={<FolderKanban />}
        title="No projects match"
        description="Try another search or clear the filters."
      />
    ),
  },
};

/** A sortable header's button sorts by its column, ascending and then descending, and the header says so. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const table = canvas.getByRole("table", { name: "Projects" });
    const nameHeader = canvas.getByRole("columnheader", { name: "Name" });
    await expect(nameHeader).toHaveAttribute("aria-sort", "none");
    await expect(canvas.getByRole("columnheader", { name: "Status" })).not.toHaveAttribute("aria-sort");

    await userEvent.click(within(nameHeader).getByRole("button", { name: "Name" }));
    await expect(args.onSortChange).toHaveBeenLastCalledWith("name");
    await expect(nameHeader).toHaveAttribute("aria-sort", "ascending");
    await expect(rowNames(table)).toEqual(["Brand refresh", "Data migration", "Mobile app", "Website redesign"]);

    await userEvent.click(within(nameHeader).getByRole("button", { name: "Name" }));
    await expect(nameHeader).toHaveAttribute("aria-sort", "descending");
    await expect(rowNames(table)[0]).toBe("Website redesign");
  },
};

/**
 * Select all checks every row and clears them again; with some selected the header box is mixed. A click on
 * a row's box selects the row without activating it, while a click elsewhere in the row, Enter or Space
 * activates it.
 */
export const SelectionInteractions: Story = {
  ...Selection,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const all = canvas.getByRole("checkbox", { name: "Select all projects" });
    await userEvent.click(all);
    for (const row of canvas.getAllByRole("row").slice(1)) await expect(row).toHaveAttribute("aria-selected", "true");

    await userEvent.click(canvas.getByRole("checkbox", { name: "Select Mobile app" }));
    await expect(all).toHaveAttribute("aria-checked", "mixed");
    await expect(canvas.getByRole("row", { name: /Mobile app/ })).toHaveAttribute("aria-selected", "false");
    await expect(args.onRowActivate).not.toHaveBeenCalled();

    await userEvent.click(all);
    await expect(all).toBeChecked();
    await userEvent.click(all);
    for (const row of canvas.getAllByRole("row").slice(1)) await expect(row).toHaveAttribute("aria-selected", "false");

    const row = canvas.getByRole("row", { name: /Data migration/ });
    await userEvent.click(within(row).getByText("Alex Lee"));
    await expect(args.onRowActivate).toHaveBeenLastCalledWith(PROJECTS[2]);
    row.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(args.onRowActivate).toHaveBeenCalledTimes(3);
  },
};

/**
 * The disclosure button opens the row's panel and says so (`aria-expanded`, `aria-controls`); Enter again closes
 * it, and the button keeps the focus. A click elsewhere in the row opens it too.
 */
export const ExpansionInteractions: Story = {
  ...Expandable,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const panelText = "Mobile app: 32 tasks, owned by John Smith.";
    const button = canvas.getByRole("button", { name: "Details of Mobile app" });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(button).not.toHaveAttribute("aria-controls");
    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText(panelText)).toBeVisible();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    const panelId = button.getAttribute("aria-controls") ?? "";
    await expect(document.getElementById(panelId)).toHaveTextContent(panelText);
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.queryByText(panelText)).not.toBeInTheDocument();

    // The row itself is a pointer convenience, not a Tab stop.
    const row = canvas.getByRole("row", { name: /Mobile app/ });
    await expect(row).not.toHaveAttribute("tabindex");
    await userEvent.click(within(row).getByText("John Smith"));
    await expect(canvas.getByText(panelText)).toBeVisible();
    await expect(button).toHaveAttribute("aria-expanded", "true");
  },
};

/** Tab reaches each sortable header's button in turn; Enter or Space sorts by it. */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const name = canvas.getByRole("button", { name: "Name" });
    await userEvent.tab();
    await expect(name).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onSortChange).toHaveBeenLastCalledWith("name");
    await expect(canvas.getByRole("columnheader", { name: "Name" })).toHaveAttribute("aria-sort", "ascending");
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Owner" })).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(canvas.getByRole("columnheader", { name: "Owner" })).toHaveAttribute("aria-sort", "ascending");
  },
};

/** A loading table is busy and shows placeholders; an empty one shows its empty state. */
export const StateInteractions: Story = {
  tags: ["!autodocs"],
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Card padding="none">
        <DataTable {...args} aria-label="Loading projects" isLoading loadingRows={2} />
      </Card>
      <Card padding="none">
        <DataTable
          {...args}
          aria-label="Archived projects"
          rows={[]}
          emptyState={<EmptyState variant="inline" title="Nothing archived" />}
        />
      </Card>
    </div>
  ),
  play: async ({ canvas }) => {
    const loading = canvas.getByRole("table", { name: "Loading projects" });
    await expect(loading).toHaveAttribute("aria-busy", "true");
    await expect(within(loading).getAllByRole("row")).toHaveLength(3);
    await expect(within(loading).queryByText("Website redesign")).not.toBeInTheDocument();
    await expect(canvas.getByRole("status")).toHaveTextContent("Nothing archived");
  },
};
