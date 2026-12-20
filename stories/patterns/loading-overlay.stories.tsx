import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button, Card, LoadingOverlay } from "@/design-system";

const meta = {
  title: "Patterns/LoadingOverlay",
  component: LoadingOverlay,
  args: {
    loading: true,
    label: "Refreshing invoices",
    showLabel: false,
    blur: false,
    children: null,
  },
  render: (args) => (
    <LoadingOverlay {...args} className="max-w-120 rounded-lg">
      <Card>
        <div>
          <p className="m-0 text-body-sm font-semibold text-fg">Recent invoices</p>
          <p className="m-0 text-caption text-fg-secondary">Updated a few moments ago</p>
        </div>
        <div className="flex flex-col gap-3 text-body-sm text-fg-secondary">
          <p className="m-0">INV-2041 — Northwind Ltd — $1,420.00</p>
          <p className="m-0">INV-2042 — Contoso Studio — $840.00</p>
          <div>
            <Button variant="secondary" size="small">
              Download CSV
            </Button>
          </div>
        </div>
      </Card>
    </LoadingOverlay>
  ),
} satisfies Meta<typeof LoadingOverlay>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Covers a region with a translucent veil and spinner while making its controls inert. */
export const Playground: Story = {};

/** `showLabel` displays the loading text beneath the spinner in addition to announcing it. */
export const WithVisibleLabel: Story = {
  args: { showLabel: true, label: "Calculating totals..." },
};

/** `blur` softens the underlying content while it reloads. */
export const Blurred: Story = {
  args: { blur: true, showLabel: true, label: "Syncing records" },
};

/**
 * Toggling `loading` sets `aria-busy` and marks covered controls `inert` so they cannot be activated while loading,
 * then restores full interactivity once finished.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render() {
    const [loading, setLoading] = useState(true);
    const [clicks, setClicks] = useState(0);
    return (
      <div className="flex max-w-120 flex-col gap-4">
        <div>
          <Button
            variant="secondary"
            size="small"
            onClick={() => {
              setLoading((current) => !current);
            }}
          >
            {loading ? "Stop loading" : "Start loading"}
          </Button>
        </div>
        <LoadingOverlay loading={loading} label="Refreshing summary" showLabel className="rounded-lg">
          <Card>
            <p className="m-0 text-body-sm font-semibold text-fg">Summary</p>
            <div className="flex items-center justify-between gap-4">
              <span className="text-body-sm text-fg-secondary">Clicks: {clicks}</span>
              <Button
                variant="primary"
                size="small"
                onClick={() => {
                  setClicks((count) => count + 1);
                }}
              >
                Run action
              </Button>
            </div>
          </Card>
        </LoadingOverlay>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent("Refreshing summary");

    // While loading, the container is aria-busy and covered controls live inside an `inert` subtree so focus cannot reach them.
    const innerButton = canvas.getByRole("button", { name: "Run action" });
    const inertWrapper = innerButton.closest("[inert]");
    await expect(inertWrapper).not.toBeNull();
    await expect(inertWrapper?.parentElement).toHaveAttribute("aria-busy", "true");
    innerButton.focus();
    await expect(innerButton).not.toHaveFocus();

    // Turn loading off: the veil clears, `inert` is removed and the inner button becomes interactive again.
    await userEvent.click(canvas.getByRole("button", { name: "Stop loading" }));
    await expect(canvas.queryByRole("status")).not.toBeInTheDocument();
    await expect(innerButton.closest("[inert]")).toBeNull();
    await expect(inertWrapper?.parentElement).not.toHaveAttribute("aria-busy");

    await userEvent.click(innerButton);
    await expect(canvas.getByText("Clicks: 1")).toBeVisible();
  },
};
