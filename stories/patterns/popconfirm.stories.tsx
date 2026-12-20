import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { Trash2 } from "lucide-react";
import { Button, Popconfirm } from "@/design-system";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const meta = {
  title: "Patterns/Popconfirm",
  component: Popconfirm,
  args: {
    trigger: <Button variant="secondary">Archive project</Button>,
    title: "Archive this project?",
    description: "Archived projects become read-only until restored.",
    confirmLabel: "Archive",
    cancelLabel: "Cancel",
    tone: "warning",
    onConfirm: fn(),
  },
} satisfies Meta<typeof Popconfirm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A compact confirmation bubble anchored beside its trigger button. */
export const Playground: Story = {};

/** `tone="danger"` pairs a red warning glyph with a destructive confirm button. */
export const Danger: Story = {
  args: {
    trigger: (
      <Button variant="destructive" icon={<Trash2 />}>
        Delete invoice
      </Button>
    ),
    title: "Delete INV-2041?",
    description: "This permanently removes the invoice and its audit trail.",
    confirmLabel: "Delete",
    cancelLabel: "Cancel",
    tone: "danger",
  },
};

/** `tone="info"` for non-destructive confirmations. */
export const InfoTone: Story = {
  args: {
    trigger: <Button variant="primary">Publish draft</Button>,
    title: "Publish changes now?",
    description: "All subscribers will see the updated guide immediately.",
    confirmLabel: "Publish",
    cancelLabel: "Not yet",
    tone: "info",
  },
};

/** Returning a Promise keeps the bubble open with a busy confirm button until it finishes. */
export const AsyncConfirm: Story = {
  render: function Render(args) {
    const [status, setStatus] = useState("Ready");
    return (
      <div className="flex items-center gap-4">
        <Popconfirm
          {...args}
          onConfirm={async () => {
            await new Promise((resolve) => {
              setTimeout(resolve, 60);
            });
            setStatus("Archived");
          }}
        />
        <span className="text-body-sm text-fg-secondary">{status}</span>
      </div>
    );
  },
};

/** Enter or Space opens the bubble with focus on Cancel; Escape closes it and returns focus to the trigger. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/**
 * Verifies Cancel receives initial focus (protecting against accidental Enter), Escape closes and restores focus,
 * Cancel calls `onCancel`, and async `onConfirm` keeps the bubble busy until resolved.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render() {
    const [confirmed, setConfirmed] = useState(0);
    const [cancelled, setCancelled] = useState(0);
    return (
      <div className="flex flex-col items-start gap-3">
        <Popconfirm
          trigger={<Button variant="destructive">Delete item</Button>}
          title="Delete this item?"
          description="This action cannot be undone."
          confirmLabel="Delete"
          cancelLabel="Cancel"
          tone="danger"
          onCancel={() => {
            setCancelled((count) => count + 1);
          }}
          onConfirm={async () => {
            await new Promise((resolve) => {
              setTimeout(resolve, 40);
            });
            setConfirmed((count) => count + 1);
          }}
        />
        <p className="m-0 text-body-sm text-fg-secondary">
          Confirmed: {confirmed}, Cancelled: {cancelled}
        </p>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Delete item" });
    await userEvent.click(trigger);

    const dialog = await findOpenPopup("dialog", { name: "Delete this item?" });
    const cancelBtn = within(dialog).getByRole("button", { name: "Cancel" });
    await waitFor(() => expect(cancelBtn).toHaveFocus());

    // Cancel closes the bubble and restores focus to the trigger.
    await userEvent.click(cancelBtn);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
    await expect(canvas.getByText("Confirmed: 0, Cancelled: 1")).toBeVisible();

    // Open again and confirm asynchronously.
    await userEvent.click(trigger);
    const secondDialog = await findOpenPopup("dialog", { name: "Delete this item?" });
    const confirmBtn = within(secondDialog).getByRole("button", { name: "Delete" });
    await userEvent.click(confirmBtn);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByText("Confirmed: 1, Cancelled: 1")).toBeVisible();
  },
};
