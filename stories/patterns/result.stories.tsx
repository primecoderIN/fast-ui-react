import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button, Result, type ResultStatus } from "@/design-system";

const meta = {
  title: "Patterns/Result",
  component: Result,
  args: {
    status: "success",
    title: "Payment complete",
    description: "Receipt #INV-2041 has been emailed to billing@northwind.example.",
    actions: (
      <>
        <Button variant="primary">View receipt</Button>
        <Button variant="secondary">Back to dashboard</Button>
      </>
    ),
  },
} satisfies Meta<typeof Result>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Full-page or section outcome with a large tinted state glyph, headline, supporting copy and actions. */
export const Playground: Story = {};

const STATUSES: readonly { status: ResultStatus; title: string; description: string }[] = [
  { status: "success", title: "Transfer completed", description: "Funds arrived in the destination account." },
  { status: "error", title: "Payment declined", description: "Check the card details or try another payment method." },
  { status: "warning", title: "Verification pending", description: "Some payouts are paused until documents clear." },
  { status: "info", title: "Import scheduled", description: "We will email you once all rows finish processing." },
  { status: "not-found", title: "Page not found", description: "The record you requested was moved or deleted." },
  { status: "forbidden", title: "Access denied", description: "Ask an administrator to grant billing permissions." },
];

/** Every built-in outcome status picks its default glyph and tone. */
export const Statuses: Story = {
  render: () => (
    <div className="grid gap-6 md:grid-cols-2">
      {STATUSES.map((item) => (
        <div key={item.status} className="rounded-lg border border-line bg-surface">
          <Result status={item.status} title={item.title} description={item.description} />
        </div>
      ))}
    </div>
  ),
};

/** Optional `children` render structured detail beneath the actions. */
export const WithDetails: Story = {
  args: {
    status: "error",
    title: "Submission failed",
    description: "Fix the items below before sending the report again.",
    announce: "assertive",
    actions: <Button variant="primary">Retry submission</Button>,
    children: (
      <div className="rounded-md border border-line bg-faint p-4 text-body-sm text-fg-secondary">
        <p className="m-0 font-semibold text-fg">Error reference: ERR-4092</p>
        <p className="m-0 mt-1">Tax registration number is missing for the selected region.</p>
      </div>
    ),
  },
};

/** Verifies heading levels, status attributes and optional live-region roles. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => (
    <div className="flex flex-col gap-6">
      <Result status="not-found" title="Invoice not found" headingLevel="h1" />
      <Result status="error" title="Could not save" announce="assertive" />
      <Result status="success" title="Saved" announce="polite" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: "Invoice not found" })).toBeVisible();
    await expect(canvas.getByRole("alert")).toHaveTextContent("Could not save");
    await expect(canvas.getByRole("status")).toHaveTextContent("Saved");
  },
};
