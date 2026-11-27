import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { CircleAlert, Clock, Loader, ShoppingCart, TrendingUp, UserRound } from "lucide-react";
import { Stat, StatGroup } from "@/design-system";

const meta = {
  title: "Patterns/Stat",
  component: Stat,
  args: {
    label: "Revenue",
    value: "$12,480",
    description: "this month",
    trend: { text: "+8.4% vs last month", direction: "up", sentiment: "positive" },
    icon: <TrendingUp />,
    tone: "brand",
  },
  decorators: [
    (Story) => (
      <div className="max-w-70">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component: [
          "One figure with its label, and optionally a line of context, an icon and a trend. On its own a `Stat` is",
          "a card; inside a `StatGroup` it is one of a named list, drawn as separate cards (`cards`, the default) or",
          "as cells of one card (`strip`). The items stack on a narrow screen.",
        ].join(" "),
      },
    },
  },
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** A wide frame for the groups. */
const wide: Decorator[] = [
  (Story) => (
    <div className="w-200 max-w-none">
      <Story />
    </div>
  ),
];

/**
 * The trend's colour follows `sentiment`, not `direction`: an error rate going up is bad news, a
 * waiting time going down is good news.
 */
export const Trends: Story = {
  decorators: wide,
  render: () => (
    <StatGroup aria-label="Service health">
      <Stat
        label="Revenue"
        value="$12,480"
        icon={<TrendingUp />}
        trend={{ text: "+8.4% vs last month", direction: "up", sentiment: "positive" }}
      />
      <Stat
        label="Error rate"
        value="2.1%"
        icon={<CircleAlert />}
        tone="error"
        trend={{ text: "+0.6 pts vs last month", direction: "up", sentiment: "negative" }}
      />
      <Stat
        label="Average response"
        value="47 ms"
        icon={<Clock />}
        tone="neutral"
        trend={{ text: "−3 ms vs last month", direction: "down", sentiment: "neutral" }}
      />
    </StatGroup>
  ),
};

/** A row of cards: a named list, each card a list item. */
export const Cards: Story = {
  decorators: wide,
  render: () => (
    <StatGroup aria-label="Order summary">
      <Stat label="Orders" value={128} description="this month" icon={<ShoppingCart />} />
      <Stat label="Processing" value={37} description="29%" icon={<Loader />} tone="info" />
      <Stat label="Failed" value={4} description="in the last hour" icon={<CircleAlert />} tone="error" />
      <Stat label="Visitors today" value={211} icon={<UserRound />} tone="accent" />
    </StatGroup>
  ),
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole("list", { name: "Order summary" });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(4);
  },
};

/** One card split into cells, each figure in the brand colour. A strip shows no icon. */
export const Strip: Story = {
  decorators: wide,
  render: () => (
    <StatGroup aria-label="Project summary" variant="strip">
      <Stat label="Open" value={24} description="Across all teams" />
      <Stat label="In progress" value={12} description="3 due this week" />
      <Stat label="Done" value={128} trend={{ text: "+14 this week", direction: "up", sentiment: "positive" }} />
    </StatGroup>
  ),
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole("list", { name: "Project summary" });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  },
};
