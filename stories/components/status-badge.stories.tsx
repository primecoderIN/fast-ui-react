import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusBadge, type StatusTone } from "@/design-system";

const meta = {
  title: "Components/StatusBadge",
  component: StatusBadge,
  args: { tone: "success", children: "Active", size: "medium", dot: false },
} satisfies Meta<typeof StatusBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const STATUSES: readonly { tone: StatusTone; label: string }[] = [
  { tone: "success", label: "Active" },
  { tone: "info", label: "In progress" },
  { tone: "warning", label: "Needs review" },
  { tone: "error", label: "Failed" },
  { tone: "neutral", label: "Inactive" },
  { tone: "pending", label: "Pending" },
  { tone: "reserved", label: "On hold" },
];

/** The seven tones, each with a status it suits. The caller maps a status to its tone. */
export const Tones: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      {STATUSES.map(({ tone, label }) => (
        <StatusBadge key={tone} {...args} tone={tone}>
          {label}
        </StatusBadge>
      ))}
    </div>
  ),
};

/** `dot` puts a dot in the tone's colour before the label. */
export const WithDot: Story = {
  ...Tones,
  args: { dot: true },
};

/** Small is the tighter badge for dense tables; medium is at least 74px wide so a column of them lines up. */
export const Small: Story = {
  ...Tones,
  args: { size: "small" },
};
