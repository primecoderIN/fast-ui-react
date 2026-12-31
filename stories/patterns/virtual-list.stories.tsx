import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button, Tag, VirtualList, type VirtualListHandle } from "@/design-system";
import { keyboardFocus } from "../keyboard";

interface LogEntry {
  id: number;
  service: string;
  message: string;
}

const ITEMS: readonly LogEntry[] = Array.from({ length: 1000 }, (_, index) => ({
  id: index + 1,
  service: index % 3 === 0 ? "gateway" : index % 3 === 1 ? "billing" : "worker",
  message: `Event #${String(index + 1)} processed in ${String(12 + (index % 35))} ms`,
}));

const meta = {
  title: "Patterns/VirtualList",
  component: VirtualList<LogEntry>,
  args: {
    items: ITEMS,
    itemHeight: 44,
    height: 260,
    overscan: 4,
    "aria-label": "Audit log entries",
    getItemKey: (item) => item.id,
    renderItem: (item) => (
      <div className="flex w-full items-center justify-between gap-3">
        <span className="truncate font-medium text-fg">{item.message}</span>
        <Tag size="small" tone="neutral">
          {item.service}
        </Tag>
      </div>
    ),
  },
  decorators: [
    (Story) => (
      <div className="max-w-130">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof VirtualList<LogEntry>>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Windowed 1,000-row list mounting only visible rows plus overscan. */
export const Playground: Story = {};

/** Empty state when the list has no items. */
export const Empty: Story = {
  args: {
    items: [],
    emptyText: "No log entries found.",
  },
};

/** Keyboard focus on the scrollable list container. */
export const Keyboard: Story = { ...keyboardFocus("[role='list']") };

/** Verifies only a small slice of 1,000 items is mounted and `scrollToIndex` jumps cleanly. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render(args) {
    const listRef = useRef<VirtualListHandle>(null);
    const [picked, setPicked] = useState<string>("none");
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Button
            size="small"
            variant="secondary"
            onClick={() => {
              listRef.current?.scrollToIndex(500);
            }}
          >
            Jump to #501
          </Button>
          <span className="text-caption text-fg-secondary">Picked: {picked}</span>
        </div>
        <VirtualList
          {...args}
          listRef={listRef}
          onItemClick={(item) => {
            setPicked(String(item.id));
          }}
        />
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const rendered = canvas.getAllByRole("listitem");
    await expect(rendered.length).toBeLessThan(30);

    await userEvent.click(canvas.getByRole("button", { name: "Jump to #501" }));
    const target = await canvas.findByRole("button", { name: /Event #501/ });
    await userEvent.click(target);
    await expect(canvas.getByText("Picked: 501")).toBeVisible();
  },
};
