import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { DescriptionList, Link } from "@/design-system";

const meta = {
  title: "Patterns/DescriptionList",
  component: DescriptionList,
  args: {
    items: [
      { term: "Order", description: "#1042" },
      { term: "Status", description: "Shipped" },
      { term: "Placed", description: "24 October 2026" },
      { term: "Customer", description: <Link href="#ada">Ada Lovelace</Link> },
    ],
  },
  decorators: [
    (Story) => (
      <div className="max-w-110">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DescriptionList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Each value is announced with its term. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("term")).toHaveLength(4);
    await expect(canvas.getAllByRole("definition")).toHaveLength(4);
  },
};

/** The terms in a column beside the values. */
export const Horizontal: Story = { args: { layout: "horizontal", dividers: true } };

export const WithDividers: Story = { args: { dividers: true } };
