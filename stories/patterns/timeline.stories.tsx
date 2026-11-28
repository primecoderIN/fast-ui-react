import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Check, Truck } from "lucide-react";
import { Timeline } from "@/design-system";

const meta = {
  title: "Patterns/Timeline",
  component: Timeline,
  args: {
    "aria-label": "Order history",
    events: [
      {
        id: "delivered",
        title: "Delivered",
        time: "Today, 14:05",
        dateTime: "2026-10-24T14:05",
        tone: "success",
        icon: <Check />,
        description: "Left with the neighbour at number 12.",
      },
      {
        id: "shipped",
        title: "Shipped",
        time: "Yesterday, 09:30",
        dateTime: "2026-10-23T09:30",
        tone: "info",
        icon: <Truck />,
      },
      { id: "paid", title: "Payment received", time: "22 October, 18:12", dateTime: "2026-10-22T18:12" },
      { id: "placed", title: "Order placed", time: "22 October, 18:10", dateTime: "2026-10-22T18:10" },
    ],
  },
  decorators: [
    (Story) => (
      <div className="max-w-90">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An ordered list: a screen reader counts the events. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("list", { name: "Order history" })).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4);
    await expect(canvas.getByText("Today, 14:05")).toHaveAttribute("datetime", "2026-10-24T14:05");
  },
};

export const WithProblem: Story = {
  args: {
    events: [
      {
        id: "failed",
        title: "Payment failed",
        time: "Today, 10:00",
        tone: "error",
        description: "The card was declined.",
      },
      { id: "retry", title: "Waiting for a new payment method", tone: "warning" },
    ],
  },
};
