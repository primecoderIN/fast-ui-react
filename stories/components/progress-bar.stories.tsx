import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProgressBar } from "@/design-system";

const meta = {
  title: "Components/ProgressBar",
  component: ProgressBar,
  args: { label: "Loading" },
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Indeterminate: the block slides the way the text runs, so it reverses in right-to-left. */
export const Playground: Story = {};

/** Along the top edge of a card while its content refreshes. */
export const InACard: Story = {
  render: (args) => (
    <div className="max-w-120 overflow-hidden rounded-lg border border-line bg-surface">
      <ProgressBar {...args} />
      <p className="p-5 text-body-sm text-fg-secondary">Refreshing the list.</p>
    </div>
  ),
};
