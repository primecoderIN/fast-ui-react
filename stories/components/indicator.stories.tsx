import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Bell, Mail } from "lucide-react";
import { Avatar, Button, Indicator, type IndicatorPosition, type IndicatorTone } from "@/design-system";

const meta = {
  title: "Components/Indicator",
  component: Indicator,
  args: {
    tone: "success",
    position: "bottom-end",
    label: "Online",
    children: <Avatar name="Ada Lovelace" size={40} />,
  },
} satisfies Meta<typeof Indicator>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A status dot anchored on a corner of an avatar. */
export const Playground: Story = {};

/** A count badge over an icon button. */
export const WithCount: Story = {
  args: {
    tone: "error",
    position: "top-end",
    content: 3,
    label: "3 unread notifications",
    children: <Button variant="secondary" icon={<Bell />} aria-label="Notifications" />,
  },
};

const TONES: readonly IndicatorTone[] = [
  "primary",
  "success",
  "warning",
  "error",
  "info",
  "neutral",
  "pending",
  "reserved",
];

/** Semantic tones for dots and count badges. */
export const Tones: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-6">
      {TONES.map((tone, index) => (
        <Indicator key={tone} tone={tone} content={index + 1} label={`${String(index + 1)} ${tone}`}>
          <Avatar name={tone} tone="soft" size={38} />
        </Indicator>
      ))}
    </div>
  ),
};

const POSITIONS: readonly IndicatorPosition[] = ["top-end", "top-start", "bottom-end", "bottom-start"];

/** Logical corners mirror automatically in right-to-left layouts. */
export const Positions: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-6">
      {POSITIONS.map((position) => (
        <Indicator key={position} position={position} tone="primary">
          <Avatar name="Jane Doe" size={38} tone="soft" />
        </Indicator>
      ))}
    </div>
  ),
};

/** `pulse` draws attention to a dot (honouring reduced motion); `hidden` suppresses the mark without unmounting the child. */
export const PulseAndHidden: Story = {
  render: () => (
    <div className="flex items-center gap-6">
      <Indicator tone="success" pulse label="Live session">
        <Button variant="secondary" icon={<Mail />} aria-label="Messages" />
      </Indicator>
      <Indicator tone="error" content={0} hidden label="No unread messages">
        <Button variant="secondary" icon={<Bell />} aria-label="Alerts" />
      </Indicator>
    </div>
  ),
};

/** Verifies count visibility, screen-reader text and `hidden` suppression. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => (
    <div className="flex items-center gap-6">
      <Indicator tone="error" content="9+" label="More than 9 unread messages">
        <Button variant="secondary" icon={<Mail />} aria-label="Inbox" />
      </Indicator>
      <Indicator tone="error" content={5} hidden label="Hidden alerts">
        <Button variant="secondary" icon={<Bell />} aria-label="Muted alerts" />
      </Indicator>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("9+")).toBeVisible();
    await expect(canvas.getByText("More than 9 unread messages")).toBeInTheDocument();
    await expect(canvas.queryByText("Hidden alerts")).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Muted alerts" })).toBeVisible();
  },
};
