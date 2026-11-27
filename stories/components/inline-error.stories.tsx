import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { InlineError } from "@/design-system";

const meta = {
  title: "Components/InlineError",
  component: InlineError,
  args: { message: "The list could not be loaded.", retryLabel: "Try again", onRetry: fn() },
} satisfies Meta<typeof InlineError>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Without `onRetry` it is the message alone. */
export const WithoutRetry: Story = {
  args: { onRetry: undefined, retryLabel: undefined },
};

/** The message is an alert, and its button calls `onRetry`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("The list could not be loaded.");
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(args.onRetry).toHaveBeenCalledOnce();
  },
};
