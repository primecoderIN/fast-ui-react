import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { TransferList } from "@/design-system";

const LABELS = {
  available: "Available",
  chosen: "Selected",
  moveToChosen: "Add selected",
  moveToAvailable: "Remove selected",
  moveAllToChosen: "Add all",
  moveAllToAvailable: "Remove all",
  count: (ticked: number, total: number) => `${String(ticked)}/${String(total)}`,
};
const ITEMS = [
  { id: "read", label: "Read" },
  { id: "write", label: "Write" },
  { id: "delete", label: "Delete" },
  { id: "invite", label: "Invite people" },
  { id: "billing", label: "Billing", disabled: true },
];

// Controlled: the story keeps the chosen ids and prints them under the lists.
const meta = {
  title: "Patterns/TransferList",
  component: TransferList,
  args: {
    items: ITEMS,
    value: ["read"],
    labels: LABELS,
    "aria-label": "Permissions",
    listHeight: 160,
    onValueChange: fn(),
  },
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState<readonly string[]>(initial);
    return (
      <div className="flex flex-col gap-3">
        <TransferList
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
        />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  decorators: [
    (Story) => (
      <div className="max-w-140">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TransferList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "Permissions" })).toBeVisible();
    await expect(canvas.getByRole("group", { name: "Available" })).toBeVisible();
    await expect(canvas.getByRole("group", { name: "Selected" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Add selected" })).toBeDisabled();
  },
};

export const Empty: Story = { args: { value: [] } };

export const Disabled: Story = { args: { disabled: true } };

/** Each box and button is a Tab stop: Space ticks an item, and Enter on an arrow moves what is ticked. */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("checkbox", { name: "Write" })).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(canvas.getByRole("checkbox", { name: "Write" })).toBeChecked();
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole("checkbox", { name: "Invite people" })).toHaveFocus();
    // Billing is disabled, so the next stop is the first arrow.
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Add all" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Add selected" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText('value: ["read","write"]')).toBeVisible();
  },
};

/** An app's ids may hold spaces: each box is still named by its own row. */
export const SpacedIds: Story = {
  args: {
    items: [
      { id: "can read", label: "Read files" },
      { id: "can write", label: "Write files" },
    ],
    value: ["can write"],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox", { name: "Read files" })).toBeInTheDocument();
    await expect(canvas.getByRole("checkbox", { name: "Write files" })).toBeInTheDocument();
  },
};

/** Tick items and press the arrow; the double arrows move every item that can move, and a disabled item stays. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: "Write" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Delete" }));
    await userEvent.click(canvas.getByRole("button", { name: "Add selected" }));
    await expect(canvas.getByText('value: ["read","write","delete"]')).toBeVisible();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["read", "write", "delete"]);

    await userEvent.click(canvas.getByRole("checkbox", { name: "Read" }));
    await userEvent.click(canvas.getByRole("button", { name: "Remove selected" }));
    await expect(canvas.getByText('value: ["write","delete"]')).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Add all" }));
    // Billing is disabled, so it stays where it is.
    await expect(canvas.getByText('value: ["write","delete","read","invite"]')).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove all" }));
    await expect(canvas.getByText("value: []")).toBeVisible();
  },
};
