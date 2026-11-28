import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { ProgressBar } from "@/design-system";

const meta = {
  title: "Components/ProgressBar",
  component: ProgressBar,
  args: { label: "Loading" },
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Indeterminate: the block slides the way the text runs, so it reverses in right-to-left. With reduced motion
 * the block stays still and the whole bar shows, faded.
 */
export const Playground: Story = {};

/** Along the top edge of a card while its content refreshes. */
export const InACard: Story = {
  render: (args) => (
    <div className="max-w-120 overflow-hidden rounded-lg border border-line bg-surface">
      <ProgressBar {...args} />
      <p className="p-5 text-body-sm text-fg-secondary">Refreshing the list.</p>
    </div>
  ),
};

/** `valueText` is what a screen reader says in place of a value, in the app's language. */
export const WithValueText: Story = {
  args: { label: "Loading", valueText: "Refreshing the list" },
};

/**
 * The bar is named by its label. Without `valueText` it has no value text, so none of Base UI's English reaches a
 * screen reader; with it, that text is the value text.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: (args) => (
    <div className="flex flex-col gap-4">
      <ProgressBar {...args} />
      <ProgressBar label="Saving" valueText="Saving the changes" />
    </div>
  ),
  play: async ({ canvas }) => {
    const plain = canvas.getByRole("progressbar", { name: "Loading" });
    await expect(plain).not.toHaveAttribute("aria-valuetext");
    await expect(plain).not.toHaveAttribute("aria-valuenow");
    await expect(canvas.getByRole("progressbar", { name: "Saving" })).toHaveAttribute(
      "aria-valuetext",
      "Saving the changes",
    );
  },
};
