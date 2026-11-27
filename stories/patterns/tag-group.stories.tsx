import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { TagGroup, type TagGroupItem } from "@/design-system";

const FILTERS: readonly TagGroupItem[] = [
  { id: "status", label: "Status: Active" },
  { id: "owner", label: "Owner: Jane Doe" },
  { id: "created", label: "Created: this month" },
];

const meta = {
  title: "Patterns/TagGroup",
  component: TagGroup,
  args: {
    items: FILTERS,
    "aria-label": "Active filters",
    onRemove: fn(),
    onClearAll: fn(),
    labels: { remove: (label) => `Remove filter ${label}`, clearAll: "Clear all" },
  },
  // The story keeps the tags, removing them as they are used.
  render: function Render({ items: initial, onRemove, onClearAll, ...args }) {
    const [items, setItems] = useState(initial);
    return (
      <TagGroup
        {...args}
        items={items}
        onRemove={(id) => {
          setItems((current) => current.filter((item) => item.id !== id));
          onRemove(id);
        }}
        onClearAll={() => {
          setItems([]);
          onClearAll?.();
        }}
      />
    );
  },
} satisfies Meta<typeof TagGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Removable tags, here the filters in force; each tag is a button that removes it. With none it renders nothing. */
export const Playground: Story = {};

/** Without `onClearAll` there is no Clear all. */
export const WithoutClearAll: Story = {
  args: { onClearAll: undefined },
};

/** A tag's button removes it; Clear all removes the rest, and with none left nothing is rendered. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole("list", { name: "Active filters" })).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await userEvent.click(canvas.getByRole("button", { name: "Remove filter Owner: Jane Doe" }));
    await expect(args.onRemove).toHaveBeenLastCalledWith("owner");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);

    await userEvent.click(canvas.getByRole("button", { name: "Clear all" }));
    await expect(args.onClearAll).toHaveBeenCalledOnce();
    await expect(canvas.queryByRole("list")).not.toBeInTheDocument();
  },
};
