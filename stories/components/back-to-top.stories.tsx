import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { BackToTop } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Components/BackToTop",
  component: BackToTop,
  args: {
    label: "Back to top",
    alwaysVisible: true,
    position: "static",
  },
} satisfies Meta<typeof BackToTop>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Icon-only pill button (shown inline with `position="static"` and `alwaysVisible`). */
export const Playground: Story = {};

/** Shows the label beside the upward arrow icon. */
export const WithLabel: Story = {
  args: {
    showLabel: true,
  },
};

/** Keyboard focus ring on the button. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** Clicking triggers scroll-to-top and invokes `onClick`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: {
    onClick: fn(),
  },
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole("button", { name: "Back to top" });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};
