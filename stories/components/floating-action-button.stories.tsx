import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor } from "storybook/test";
import { Copy, Pencil, Plus } from "lucide-react";
import { FloatingActionButton, MenuItem } from "@/design-system";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const onNew = fn().mockName("New order");

const meta = {
  title: "Components/FloatingActionButton",
  component: FloatingActionButton,
  parameters: { layout: "fullscreen" },
  args: { icon: <Plus />, "aria-label": "New order", onClick: onNew },
  decorators: [
    (Story) => (
      <div className="h-72 p-6 text-body-sm text-fg-secondary">
        <p>The button is fixed to the corner of the window.</p>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FloatingActionButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Fixed to the end corner of the window, above the page but below popups and dialogs. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "New order" });
    await expect(getComputedStyle(button).position).toBe("fixed");
  },
};

/** With a label beside the glyph it is an extended button, named by its text. */
export const Extended: Story = {
  args: { children: "New order", "aria-label": undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "New order" })).toBeVisible();
  },
};

export const StartCorner: Story = { args: { position: "bottom-start" } };

/** With `actions` the button opens a menu of several, above it. */
export const WithActions: Story = {
  args: {
    onClick: undefined,
    actions: (
      <>
        <MenuItem icon={<Pencil />}>New order</MenuItem>
        <MenuItem icon={<Copy />}>Copy last order</MenuItem>
      </>
    ),
  },
};

/** Tab moves to the button; Enter or Space presses it. */
export const Keyboard: Story = { ...keyboardFocus("button") };

export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "New order" }));
    await expect(onNew).toHaveBeenCalled();
  },
};

/** The menu opens above the button; its items are Menu's. */
export const MenuInteractions: Story = {
  ...WithActions,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "New order" }));
    const menu = await findOpenPopup("menu");
    await expect(menu).toBeVisible();
    await expect(screen.getAllByRole("menuitem")).toHaveLength(2);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  },
};
