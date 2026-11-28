import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Separator } from "@/design-system";

const meta = {
  title: "Components/Separator",
  component: Separator,
  decorators: [
    (Story) => (
      <div className="w-full max-w-90">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3 text-body-sm text-fg-body">
      <span>Above</span>
      <Separator {...args} />
      <span>Below</span>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal");
  },
};

/** A vertical rule fills the height of the row it is in. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
  render: (args) => (
    <div className="flex h-8 items-center gap-3 text-body-sm text-fg-body">
      <span>Edit</span>
      <Separator {...args} />
      <span>Share</span>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  },
};

export const Strong: Story = { args: { tone: "strong" } };
