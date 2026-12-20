import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import {
  Avatar,
  Button,
  EmptyState,
  NotificationList,
  type NotificationItem,
  type NotificationListLabels,
} from "@/design-system";
import { keyboardFocus } from "../keyboard";

const LABELS: NotificationListLabels = {
  list: "Notifications",
  unread: "Unread",
  markRead: (item) => `Mark ${item.title} as read`,
  dismiss: (item) => `Dismiss ${item.title}`,
};

const INITIAL_ITEMS: readonly NotificationItem[] = [
  {
    id: "n-1",
    title: "Invoice #2041 paid",
    description: "Northwind Ltd paid $1,420.00 via bank transfer.",
    timestamp: "2m ago",
    unread: true,
    tone: "success",
    action: { label: "View receipt", onClick: fn() },
  },
  {
    id: "n-2",
    title: "Ada Lovelace mentioned you",
    description: "Can you review the Q3 budget allocation before Friday?",
    timestamp: "1h ago",
    unread: true,
    leading: <Avatar name="Ada Lovelace" size={40} tone="soft" />,
  },
  {
    id: "n-3",
    title: "Export ready",
    description: "Monthly ledger CSV is ready to download.",
    timestamp: "Yesterday",
    unread: false,
    tone: "info",
  },
];

const meta = {
  title: "Patterns/NotificationList",
  component: NotificationList,
  args: {
    items: INITIAL_ITEMS,
    labels: LABELS,
    onRead: fn(),
    onDismiss: fn(),
    dividers: true,
  },
} satisfies Meta<typeof NotificationList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Persistent inbox notifications with unread highlight, timestamps, actions, mark-as-read and dismiss controls. */
export const Playground: Story = {
  render: function Render(args) {
    const [items, setItems] = useState<readonly NotificationItem[]>(args.items);
    return (
      <div className="max-w-140">
        <NotificationList
          {...args}
          items={items}
          empty={<EmptyState title="All caught up" description="New notifications will show here." variant="inline" />}
          onRead={(id) => {
            setItems((current) => current.map((item) => (item.id === id ? { ...item, unread: false } : item)));
          }}
          onDismiss={(id) => {
            setItems((current) => current.filter((item) => item.id !== id));
          }}
        />
      </div>
    );
  },
};

/** Renders the `empty` slot when all notifications have been cleared. */
export const Empty: Story = {
  args: {
    items: [],
    empty: <EmptyState title="All caught up" description="New notifications will show here." />,
  },
};

/** Without horizontal rules between rows. */
export const WithoutDividers: Story = {
  args: { dividers: false },
};

/** Row actions, mark-as-read and dismiss controls are reached with Tab and keep focus in the list on removal. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/**
 * Verifies unread announcement, inline action callback, mark-as-read state update, dismissal and keyboard focus
 * retention across rows and onto `emptyFocusRef` when the last item is dismissed.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render() {
    const resetRef = useRef<HTMLButtonElement>(null);
    const [lastAction, setLastAction] = useState("None");
    const [items, setItems] = useState<readonly NotificationItem[]>([
      {
        id: "1",
        title: "Build succeeded",
        description: "Release 1.2.0 passed all checks.",
        timestamp: "Just now",
        unread: true,
        tone: "success",
        action: {
          label: "Inspect",
          onClick: () => {
            setLastAction("Inspect");
          },
        },
      },
      {
        id: "2",
        title: "Storage warning",
        description: "Workspace usage crossed 80%.",
        timestamp: "10m ago",
        unread: false,
        tone: "warning",
      },
    ]);

    return (
      <div className="flex max-w-140 flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-body-sm text-fg-secondary">Last action: {lastAction}</span>
          <Button
            ref={resetRef}
            variant="secondary"
            size="small"
            onClick={() => {
              setItems([]);
            }}
          >
            Clear all
          </Button>
        </div>
        <NotificationList
          items={items}
          labels={LABELS}
          emptyFocusRef={resetRef}
          empty={<EmptyState title="No notifications" variant="inline" />}
          onRead={(id) => {
            setItems((current) => current.map((item) => (item.id === id ? { ...item, unread: false } : item)));
          }}
          onDismiss={(id) => {
            setItems((current) => current.filter((item) => item.id !== id));
          }}
        />
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const list = canvas.getByRole("list", { name: "Notifications" });
    const rows = within(list).getAllByRole("listitem");
    await expect(rows).toHaveLength(2);
    await expect(rows[0]).toHaveAttribute("data-unread", "");
    await expect(rows[1]).not.toHaveAttribute("data-unread");

    // Inline action runs.
    await userEvent.click(canvas.getByRole("button", { name: "Inspect" }));
    await expect(canvas.getByText("Last action: Inspect")).toBeVisible();

    // Mark first notification as read via keyboard; focus stays inside the row.
    const markRead = canvas.getByRole("button", { name: "Mark Build succeeded as read" });
    markRead.focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.queryByRole("button", { name: "Mark Build succeeded as read" })).not.toBeInTheDocument();
    await expect(rows[0]).not.toHaveAttribute("data-unread");

    // Dismiss first row via keyboard; focus moves to the next row's dismiss button.
    const firstDismiss = canvas.getByRole("button", { name: "Dismiss Build succeeded" });
    firstDismiss.focus();
    await userEvent.keyboard("{Enter}");
    const secondDismiss = canvas.getByRole("button", { name: "Dismiss Storage warning" });
    await expect(secondDismiss).toHaveFocus();

    // Dismiss the last row via keyboard; empty state shows and focus moves to `emptyFocusRef`.
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("No notifications")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Clear all" })).toHaveFocus();
  },
};
