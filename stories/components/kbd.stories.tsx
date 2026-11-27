import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Kbd } from "@/design-system";

const meta = {
  title: "Components/Kbd",
  component: Kbd,
  args: { children: "Esc" },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A `<kbd>`: a screen reader knows it is a key. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Esc").tagName).toBe("KBD");
  },
};

/** A combination is one key cap for each key. */
export const InText: Story = {
  render: () => (
    <p className="m-0 text-body-sm text-fg-body">
      Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> to search, or <Kbd>Esc</Kbd> to close.
    </p>
  ),
};
