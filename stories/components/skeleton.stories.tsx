import type { Meta, StoryObj } from "@storybook/react-vite";
import { SkeletonCard, SkeletonItem, SkeletonTable, SkeletonText } from "@/design-system";

const meta = {
  title: "Components/Skeleton",
  component: SkeletonText,
  subcomponents: { SkeletonCard, SkeletonTable, SkeletonItem },
  args: { label: "Loading details", lines: 3 },
  decorators: [
    (Story) => (
      <div className="max-w-120">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SkeletonText>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Lines of text that have not arrived; the last one is shorter, as a paragraph's is. */
export const Text: Story = {};

/** A heading line and two lines of text on a card. */
export const Card: Story = {
  render: () => <SkeletonCard label="Loading the profile" />,
};

/** Rows for a table that is loading. */
export const Table: Story = {
  render: () => (
    <div className="rounded-lg border border-line bg-surface">
      <SkeletonTable label="Loading rows" rows={4} columns={5} />
    </div>
  ),
};

/** One bar, 12px or 16px tall, for a placeholder of your own. It is decorative: label the region around it. */
export const Item: Story = {
  render: () => (
    <div role="progressbar" aria-busy="true" aria-label="Loading totals" className="flex flex-col gap-2">
      <SkeletonItem size={16} width="40%" />
      <SkeletonItem width="80%" />
    </div>
  ),
};
