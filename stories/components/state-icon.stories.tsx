import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleAlert, CircleCheck, Clock, Info, Lock, SearchX, TriangleAlert } from "lucide-react";
import { StateIcon, type ToneName } from "@/design-system";

const meta = {
  title: "Components/StateIcon",
  component: StateIcon,
  args: { icon: <SearchX />, tone: "neutral", size: "medium" },
} satisfies Meta<typeof StateIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const STATES: readonly { tone: ToneName; icon: ReactNode; label: string }[] = [
  { tone: "neutral", icon: <SearchX />, label: "No results" },
  { tone: "success", icon: <CircleCheck />, label: "Done" },
  { tone: "error", icon: <CircleAlert />, label: "Failed" },
  { tone: "warning", icon: <TriangleAlert />, label: "Attention" },
  { tone: "info", icon: <Info />, label: "Information" },
  { tone: "pending", icon: <Clock />, label: "Pending" },
  { tone: "reserved", icon: <Lock />, label: "Reserved" },
];

/** The mark of an empty, success, error or confirmation state, in each tone. */
export const Tones: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-6">
      {STATES.map(({ tone, icon, label }) => (
        <div key={tone} className="flex flex-col items-center gap-2">
          <StateIcon {...args} tone={tone} icon={icon} />
          <span className="text-caption text-fg-secondary">{label}</span>
        </div>
      ))}
    </div>
  ),
};

/** Medium is 64px, small 40px. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-end gap-4">
      <StateIcon {...args} size="small" />
      <StateIcon {...args} size="medium" />
    </div>
  ),
};
