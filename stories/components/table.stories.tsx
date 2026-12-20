import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import {
  StatusBadge,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/design-system";

const INVOICES = [
  { id: "INV-2041", customer: "Northwind Ltd", status: "Paid", tone: "success" as const, amount: "$1,420.00" },
  { id: "INV-2042", customer: "Contoso Studio", status: "Pending", tone: "pending" as const, amount: "$840.00" },
  { id: "INV-2043", customer: "Fabrikam Co", status: "Overdue", tone: "error" as const, amount: "$2,190.00" },
  { id: "INV-2044", customer: "Litware Labs", status: "Paid", tone: "success" as const, amount: "$650.00" },
];

const meta = {
  title: "Components/Table",
  component: Table,
  args: {
    dense: false,
    striped: false,
    children: null,
  },
  render: (args) => (
    <Table {...args}>
      <TableCaption>Quarterly invoices</TableCaption>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Invoice</TableHeaderCell>
          <TableHeaderCell>Customer</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell align="end">Amount</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {INVOICES.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableCell className="font-medium text-fg">{invoice.id}</TableCell>
            <TableCell>{invoice.customer}</TableCell>
            <TableCell>
              <StatusBadge tone={invoice.tone}>{invoice.status}</StatusBadge>
            </TableCell>
            <TableCell align="end" className="tabular-nums">
              {invoice.amount}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Plain semantic HTML table styled with the design system's tokens and horizontal overflow scroll. */
export const Playground: Story = {};

/** Compact cell padding for dense summaries and side panels. */
export const Dense: Story = {
  args: { dense: true },
};

/** Subtle alternating row background to guide the eye across wide columns. */
export const Striped: Story = {
  args: { striped: true },
};

const renderSelectedAndFooter = () => (
  <Table>
    <TableCaption visuallyHidden>Selected invoices summary</TableCaption>
    <TableHead>
      <TableRow>
        <TableHeaderCell>Invoice</TableHeaderCell>
        <TableHeaderCell>Customer</TableHeaderCell>
        <TableHeaderCell align="end">Amount</TableHeaderCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {INVOICES.map((invoice, index) => (
        <TableRow key={invoice.id} selected={index === 1}>
          <TableCell className="font-medium text-fg">{invoice.id}</TableCell>
          <TableCell>{invoice.customer}</TableCell>
          <TableCell align="end" className="tabular-nums">
            {invoice.amount}
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
    <TableFooter>
      <TableRow>
        <TableCell colSpan={2}>Total</TableCell>
        <TableCell align="end" className="tabular-nums">
          $5,100.00
        </TableCell>
      </TableRow>
    </TableFooter>
  </Table>
);

/** Selected rows and a summary `TableFooter`. */
export const SelectedAndFooter: Story = {
  render: renderSelectedAndFooter,
};

/** Verifies semantic table roles, caption naming, header scopes and row states. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: renderSelectedAndFooter,
  play: async ({ canvas }) => {
    const table = canvas.getByRole("table", { name: "Selected invoices summary" });
    const rows = within(table).getAllByRole("row");
    // 1 header + 4 body + 1 footer
    await expect(rows).toHaveLength(6);
    await expect(rows[2]).toHaveAttribute("data-selected", "");
    const headers = within(table).getAllByRole("columnheader");
    await expect(headers).toHaveLength(3);
    await expect(headers[0]).toHaveAttribute("scope", "col");
  },
};
