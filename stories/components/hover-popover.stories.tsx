import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor } from "storybook/test";
import { StatusBadge, HoverPopover } from "@/design-system";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const meta = {
  title: "Components/HoverPopover",
  component: HoverPopover,
  args: {
    trigger: (
      <span className="cursor-default text-body-sm text-primary-text underline decoration-dotted underline-offset-4">
        3 reviewers
      </span>
    ),
    nativeButton: false,
    "aria-label": "Reviewers",
    side: "bottom",
    align: "center",
    children: (
      <ul className="flex flex-col gap-1 p-1">
        <li className="flex items-center justify-between gap-6 text-body-sm text-fg-body">
          Jane Doe{" "}
          <StatusBadge tone="success" size="small">
            Approved
          </StatusBadge>
        </li>
        <li className="flex items-center justify-between gap-6 text-body-sm text-fg-body">
          John Smith{" "}
          <StatusBadge tone="info" size="small">
            Reviewing
          </StatusBadge>
        </li>
        <li className="flex items-center justify-between gap-6 text-body-sm text-fg-body">
          Alex Lee{" "}
          <StatusBadge tone="error" size="small">
            Declined
          </StatusBadge>
        </li>
      </ul>
    ),
  },
  decorators: [
    (Story) => (
      <div className="flex justify-center pb-30">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof HoverPopover>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The trigger here is a `<span>`, so `nativeButton` is false. */
export const Playground: Story = {};

/** Tab reaches the trigger, which is a button: Enter or Space opens the card without moving focus, and Escape closes it. Keyboard focus alone does not open it. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="button"]'),
};

/**
 * Resting the pointer on the trigger opens the card, and moving it away closes it. From the keyboard, Enter
 * opens it with focus left on the trigger, and Escape closes it.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "3 reviewers" });
    await userEvent.hover(trigger);
    const card = await findOpenPopup("dialog", { name: "Reviewers" });
    await expect(card).toHaveTextContent("Jane Doe");
    await userEvent.unhover(trigger);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(await findOpenPopup("dialog", { name: "Reviewers" })).toHaveTextContent("Alex Lee");
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  },
};
