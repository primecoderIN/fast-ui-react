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
        <MenuItem icon={<Pencil />} onClick={onEdit}>Edit</MenuItem>
        <MenuItem icon={<Copy />} onClick={onCopy}>Copy link</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<Trash2 />} tone="danger">Delete</MenuItem>
      </>
    ),
    children: <div className="flex h-32 w-72 items-center justify-center rounded-md border border-dashed border-line-strong bg-surface text-body-sm text-fg-secondary">Right-click here</div>,
  },
  decorators: [(Story) => <div className="pb-60"><Story /></div>],
} satisfies Meta<typeof ContextMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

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
