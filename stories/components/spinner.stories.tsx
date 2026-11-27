import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Spinner } from "@/design-system";

const meta = {
  title: "Components/Spinner",
  component: Spinner,
  args: { size: "medium", label: "Loading results", inherit: false },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

/** With a `label` the spinner is a status region that announces what is loading. */
export const Playground: Story = {};

/**
 * With a label the spinner is a status region holding the label as visually hidden text, which a screen
 * reader announces; the ring itself is hidden. Without one it is hidden altogether.
 */
export const Announcement: Story = {
  tags: ["!autodocs"],
  render: (args) => (
    <div className="flex items-center gap-4">
      <Spinner {...args} />
      <Spinner size="tiny" />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent("Loading results");
    await expect(status.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    await expect(canvasElement.querySelectorAll("svg[aria-hidden='true']")).toHaveLength(2);
    await expect(canvas.getAllByRole("status")).toHaveLength(1);
  },
};

/** Tiny (14px) sits inside a button, medium (20px) stands alone, large (32px) fills an empty area. */
export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Spinner size="tiny" />
      <Spinner size="medium" />
      <Spinner size="large" />
    </div>
  ),
};

/** `inherit` draws in the colour of the surrounding text instead of teal on a grey ring. */
export const Inherit: Story = {
  render: () => (
    <span className="inline-flex items-center gap-2 text-body-sm text-error-text">
      <Spinner size="tiny" inherit />
      Retrying the connection
    </span>
  ),
};
