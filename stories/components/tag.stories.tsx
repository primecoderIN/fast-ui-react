import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tag } from "@/design-system";

const meta = {
  title: "Components/Tag",
  component: Tag,
  args: { children: "Acme Inc", tone: "neutral", size: "medium", strong: false },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Neutral labels a thing, such as a category; brand carries a count. */
export const Tones: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Tag tone="neutral">Acme Inc</Tag>
      <Tag tone="brand">9 items</Tag>
      <Tag tone="brand" strong>
        24 members
      </Tag>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Tag size="small">Small</Tag>
      <Tag size="medium">Medium</Tag>
      <Tag size="large">Large</Tag>
    </div>
  ),
};
