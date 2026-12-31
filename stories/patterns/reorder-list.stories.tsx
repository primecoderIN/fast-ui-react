import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { ReorderList, type ReorderItem } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const INITIAL_ITEMS: readonly ReorderItem[] = [
  { id: "auth", label: "Authentication", description: "SSO, passkeys and session limits" },
  { id: "billing", label: "Billing & Invoices", description: "Usage meters and tax receipts" },
  { id: "webhooks", label: "Webhooks", description: "Signed event delivery and retries" },
  { id: "audit", label: "Audit Trail", description: "Immutable admin log export", disabled: true },
];

const meta = {
  title: "Patterns/ReorderList",
  component: ReorderList,
  args: {
    items: INITIAL_ITEMS,
    onItemsChange: () => {},
    "aria-label": "Navigation priority order",
  },
  render: function Render(args) {
    const [items, setItems] = useState<ReorderItem[]>([...args.items]);
    return (
      <div className="max-w-110">
        <ReorderList {...args} items={items} onItemsChange={setItems} />
      </div>
    );
  },
} satisfies Meta<typeof ReorderList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Drag-and-drop and keyboard/button reorderable list with a locked item. */
export const Playground: Story = {};

/** Entire list disabled. */
export const Disabled: Story = {
  args: {
    disabled: true,
  },
};

/** Keyboard focus ring on the first reorderable item. */
export const Keyboard: Story = { ...keyboardFocus("li") };

/** Move Down button and `Alt+ArrowUp` keyboard shortcut reorder items and announce the move. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Move down: Authentication" }));
    const rows = canvas.getAllByRole("listitem");
    await expect(rows[0]).toHaveTextContent("Billing & Invoices");
    await expect(rows[1]).toHaveTextContent("Authentication");

    rows[1]!.focus();
    await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}");
    const afterKey = canvas.getAllByRole("listitem");
    await expect(afterKey[0]).toHaveTextContent("Authentication");
  },
};
