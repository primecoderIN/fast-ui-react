import type { ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Alert, type AlertProps, type AlertTone } from "@/design-system";

// Alert's props pair `onClose` with `closeLabel` in a union, which Storybook's story types cannot map; the
// stories use the same props flattened.
type Args = Omit<AlertProps, "onClose" | "closeLabel"> & { onClose?: () => void; closeLabel?: string };

const meta = {
  title: "Patterns/Alert",
  component: Alert as ComponentType<Args>,
  args: {
    tone: "info",
    title: "Update available",
    description: "Version 4.2 fixes the export of large reports.",
  },
  decorators: [
    (Story) => (
      <div className="max-w-140">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An error alert is announced when it appears (`role="alert"`); the other tones are status regions (`role="status"`). */
export const Playground: Story = {};

const TONES: readonly { tone: AlertTone; title: string; description: string }[] = [
  { tone: "success", title: "Changes saved", description: "The new settings apply from now on." },
  { tone: "warning", title: "Storage almost full", description: "You have used 92% of your storage." },
  { tone: "error", title: "Payment method declined", description: "Update the card before the next billing date." },
  { tone: "info", title: "Update available", description: "Version 4.2 fixes the export of large reports." },
];

export const Tones: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {TONES.map((alert) => (
        <Alert key={alert.tone} {...alert} />
      ))}
    </div>
  ),
};

/** An inline action under the description, and a close button (`onClose` with `closeLabel`). */
export const WithActionAndClose: Story = {
  render: () => (
    <Alert
      tone="warning"
      title="Storage almost full"
      description="You have used 92% of your storage."
      action={{ label: "Manage storage", onClick: fn() }}
      onClose={fn()}
      closeLabel="Dismiss"
    />
  ),
};

/** The action and the close button each call their handler. A warning is a status message. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: {
    tone: "warning",
    title: "Storage almost full",
    description: "You have used 92% of your storage.",
    action: { label: "Manage storage", onClick: fn() },
    onClose: fn(),
    closeLabel: "Dismiss",
  },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Storage almost full");
    await userEvent.click(canvas.getByRole("button", { name: "Manage storage" }));
    await expect(args.action?.onClick).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole("button", { name: "Dismiss" }));
    await expect(args.onClose).toHaveBeenCalledOnce();
  },
};
