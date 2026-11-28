import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { Copy, Pencil, Trash2 } from "lucide-react";
import { ContextMenu, MenuItem, MenuSeparator } from "@/design-system";
import { findOpenPopup } from "../popup";

const onEdit = fn().mockName("Edit");
const onCopy = fn().mockName("Copy");

const meta = {
  title: "Components/ContextMenu",
  component: ContextMenu,
  args: {
    "aria-label": "Project card",
    menu: (
      <>
        <MenuItem icon={<Pencil />} onClick={onEdit}>
          Edit
        </MenuItem>
        <MenuItem icon={<Copy />} onClick={onCopy}>
          Copy link
        </MenuItem>
        <MenuSeparator />
        <MenuItem icon={<Trash2 />} tone="danger">
          Delete
        </MenuItem>
      </>
    ),
    children: (
      <div className="flex h-32 w-72 items-center justify-center rounded-md border border-dashed border-line-strong bg-surface text-body-sm text-fg-secondary">
        Right-click here
      </div>
    ),
  },
  decorators: [
    (Story) => (
      <div className="pb-60">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ContextMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** With an `aria-label` the area is a named group, and a tab stop. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "Project card" })).toHaveAttribute("tabindex", "0");
  },
};

/**
 * Tab reaches the area. There Shift and F10, or the Menu key, make the browser send it a `contextmenu` event, which
 * opens the menu with the focus in it; Escape closes it and puts the focus back on the area. (A test's key presses
 * do not reach the browser's own handling, so the story sends the event the browser would.)
 */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const area = canvas.getByRole("group", { name: "Project card" });
    await userEvent.tab();
    await expect(area).toHaveFocus();
    const box = area.getBoundingClientRect();
    area.dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: box.left, clientY: box.bottom }),
    );
    const menu = await findOpenPopup("menu");
    await waitFor(() =>
      expect(menu).toContainElement(document.activeElement instanceof HTMLElement ? document.activeElement : null),
    );
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(within(menu).getByRole("menuitem", { name: "Edit" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await waitFor(() => expect(area).toHaveFocus());
  },
};

/** A right click opens the menu at the pointer; its items are Menu's. Choosing one runs it and closes the menu; Escape closes it. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const area = canvas.getByText("Right-click here");
    await userEvent.pointer({ keys: "[MouseRight]", target: area });
    const menu = await findOpenPopup("menu");
    await expect(within(menu).getAllByRole("menuitem")).toHaveLength(3);
    await userEvent.click(within(menu).getByRole("menuitem", { name: "Copy link" }));
    await expect(onCopy).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());

    await userEvent.pointer({ keys: "[MouseRight]", target: area });
    await findOpenPopup("menu");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  },
};
