import type { Meta, StoryObj } from "@storybook/react-vite";
import { Zap } from "lucide-react";
import { IconTile, type IconTileTone } from "@/design-system";

const meta = {
  title: "Components/IconTile",
  component: IconTile,
  args: { icon: <Zap />, tone: "brand", size: "medium" },
} satisfies Meta<typeof IconTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const TONES: readonly IconTileTone[] = [
  "brand",
  "accent",
  "sky",
  "success",
  "warning",
  "error",
  "info",
  "neutral",
  "pending",
  "reserved",
];

export const Tones: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-3">
      {TONES.map((tone) => (
        <div key={tone} className="flex flex-col items-center gap-1.5">
          <IconTile {...args} tone={tone} />
          <span className="text-caption text-fg-secondary">{tone}</span>
        </div>
      ))}
    </div>
  ),
};

/** Small (32px) heads a list row, medium (38px) a section heading, large (42px) a dialog header. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-end gap-3">
      <IconTile {...args} size="small" />
      <IconTile {...args} size="medium" />
      <IconTile {...args} size="large" />
    </div>
  ),
};
