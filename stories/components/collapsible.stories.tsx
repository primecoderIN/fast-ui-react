import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import { Collapsible } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Components/Collapsible",
  component: Collapsible,
  args: {
    trigger: "Advanced options",
    onOpenChange: fn(),
    children: "These settings change how the report is built. Most people never need them.",
  },
  decorators: [
    (Story) => (
      <div className="max-w-90">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Collapsible>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const StartsOpen: Story = {
  args: { defaultOpen: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Advanced options" })).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText(/Most people never need them/)).toBeVisible();
  },
};

export const Disabled: Story = { args: { disabled: true } };

/** Tab moves to the button; Enter or Space opens and closes the section. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** The button's `aria-expanded` follows the section, and the content shows only while it is open. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole("button", { name: "Advanced options" });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByText(/Most people never need them/)).not.toBeInTheDocument();
    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    await expect(canvas.getByText(/Most people never need them/)).toBeVisible();
    await userEvent.keyboard("{Enter}");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(canvas.queryByText(/Most people never need them/)).not.toBeInTheDocument());
  },
};
