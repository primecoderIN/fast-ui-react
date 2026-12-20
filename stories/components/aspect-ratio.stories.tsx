import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { AspectRatio } from "@/design-system";

const meta = {
  title: "Components/AspectRatio",
  component: AspectRatio,
  args: {
    ratio: 16 / 9,
    children: null,
  },
  render: (args) => (
    <div className="max-w-90">
      <AspectRatio {...args} className="rounded-lg border border-line bg-subtle">
        <div className="flex size-full items-center justify-center text-body-sm font-semibold text-fg-secondary">
          16 : 9
        </div>
      </AspectRatio>
    </div>
  ),
} satisfies Meta<typeof AspectRatio>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Holds a container to a fixed width-to-height ratio. */
export const Playground: Story = {};

/** Common media ratios side by side. */
export const Ratios: Story = {
  render: () => (
    <div className="grid max-w-160 grid-cols-3 gap-4">
      {[
        { label: "1 : 1", ratio: 1 },
        { label: "4 : 3", ratio: 4 / 3 },
        { label: "16 : 9", ratio: 16 / 9 },
      ].map((item) => (
        <AspectRatio key={item.label} ratio={item.ratio} className="rounded-lg border border-line bg-subtle">
          <div className="flex size-full items-center justify-center text-body-sm font-semibold text-fg-secondary">
            {item.label}
          </div>
        </AspectRatio>
      ))}
    </div>
  ),
};

/** Verifies the computed aspect ratio geometry and safe fallback for invalid ratios. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => (
    <div className="flex gap-4">
      <div className="w-40">
        <AspectRatio ratio={2} data-testid="wide" className="rounded-md bg-subtle">
          <span className="sr-only">2 to 1 box</span>
        </AspectRatio>
      </div>
      <div className="w-40">
        <AspectRatio ratio={0} data-testid="invalid" className="rounded-md bg-subtle">
          <span className="sr-only">Fallback box</span>
        </AspectRatio>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const wide = canvas.getByTestId("wide").getBoundingClientRect();
    await expect(Math.round(wide.width / wide.height)).toBe(2);

    const fallback = canvas.getByTestId("invalid").getBoundingClientRect();
    await expect(Math.round(fallback.width / fallback.height)).toBe(1);
  },
};
