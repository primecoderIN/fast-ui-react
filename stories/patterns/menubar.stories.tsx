import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { Menubar, MenubarMenu, MenuItem, MenuSeparator } from "@/design-system";
import { readingKeys } from "../keyboard";
import { findOpenPopup } from "../popup";

const onNew = fn().mockName("New");

const meta = {
  title: "Patterns/Menubar",
  component: Menubar,
  args: {
    "aria-label": "Application",
    children: (
      <>
        <MenubarMenu label="File">
          <MenuItem onClick={onNew}>New</MenuItem>
          <MenuItem>Open</MenuItem>
          <MenuSeparator />
          <MenuItem>Close</MenuItem>
        </MenubarMenu>
        <MenubarMenu label="Edit">
          <MenuItem>Undo</MenuItem>
          <MenuItem>Redo</MenuItem>
        </MenubarMenu>
        <MenubarMenu label="View">
          <MenuItem>Zoom in</MenuItem>
          <MenuItem>Zoom out</MenuItem>
        </MenubarMenu>
      </>
    ),
  },
  decorators: [
    (Story) => (
      <div className="pb-40">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Menubar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("menubar", { name: "Application" })).toBeVisible();
    await expect(canvas.getAllByRole("menuitem")).toHaveLength(3);
  },
};

/** Tab enters the bar at its first menu (one stop); the arrow keys move along it, and Enter or Down opens a menu. */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("menuitem", { name: "File" })).toHaveFocus();
    await userEvent.keyboard(readingKeys().next);
    await expect(canvas.getByRole("menuitem", { name: "Edit" })).toHaveFocus();
  },
};

/** A click opens a menu; its item runs and closes it; with one open, moving to the next menu opens that one at once. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("menuitem", { name: "File" }));
    const file = await findOpenPopup("menu");
    await expect(within(file).getAllByRole("menuitem")).toHaveLength(3);
    await userEvent.click(within(file).getByRole("menuitem", { name: "New" }));
    await expect(onNew).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());

    await userEvent.click(canvas.getByRole("menuitem", { name: "Edit" }));
    await findOpenPopup("menu");
    await userEvent.keyboard(readingKeys().next);
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Zoom in" })).toBeVisible());
  },
};
