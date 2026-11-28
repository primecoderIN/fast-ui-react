import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { ArrowDownUp, Copy, Download, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import {
  Button,
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  MenuItem,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSubmenu,
} from "@/design-system";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

// The items' handlers, kept here so the Interactions story can check which one ran.
const onEdit = fn().mockName("Edit");
const onDuplicate = fn().mockName("Duplicate");
const onExport = fn().mockName("Export");
const onDelete = fn().mockName("Delete");

const meta = {
  title: "Components/Menu",
  component: Menu,
  subcomponents: { MenuItem, MenuSeparator, MenuRadioGroup, MenuRadioItem },
  args: {
    trigger: <Button variant="icon" aria-label="Row actions" icon={<MoreHorizontal />} />,
    align: "end",
    size: "default",
    children: (
      <>
        <MenuItem icon={<Pencil />} onClick={onEdit}>
          Edit
        </MenuItem>
        <MenuItem icon={<Copy />} onClick={onDuplicate}>
          Duplicate
        </MenuItem>
        <MenuItem icon={<Download />} onClick={onExport} disabled>
          Export
        </MenuItem>
        <MenuSeparator />
        <MenuItem icon={<Trash2 />} tone="danger" onClick={onDelete}>
          Delete
        </MenuItem>
      </>
    ),
  },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A row's actions: items with icons, a separator, and the destructive action last, in red. */
export const Playground: Story = {};

const SORTS = { name: "Name", date: "Date created", size: "Size" } as const;

/** A choice that stays in force, such as the sort order: the chosen item is ticked. */
export const RadioChoices: Story = {
  render: function Render() {
    const [sort, setSort] = useState<keyof typeof SORTS>("name");
    return (
      <Menu trigger={<Button icon={<ArrowDownUp />}>Sort: {SORTS[sort]}</Button>} align="start">
        <MenuRadioGroup value={sort} onValueChange={setSort} aria-label="Sort by">
          <MenuRadioItem value="name">{SORTS.name}</MenuRadioItem>
          <MenuRadioItem value="date">{SORTS.date}</MenuRadioItem>
          <MenuRadioItem value="size">{SORTS.size}</MenuRadioItem>
        </MenuRadioGroup>
      </Menu>
    );
  },
};

/** The roomier menu: 40px rows and 16px text. */
export const Large: Story = {
  args: {
    size: "large",
    trigger: <Button>Jane Doe</Button>,
    children: (
      <>
        <MenuItem onClick={fn()}>Profile</MenuItem>
        <MenuItem onClick={fn()}>Settings</MenuItem>
        <MenuSeparator />
        <MenuItem onClick={fn()}>Sign out</MenuItem>
      </>
    ),
  },
};

/** Enter, Space or the down arrow opens the menu on its first item. The arrow keys move between items and wrap at the ends, Enter chooses one, and Escape closes the menu and returns focus to the button. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/**
 * A click on an item runs its handler and closes the menu with focus back on the button; a disabled item
 * runs nothing. From the keyboard, Enter opens the menu on its first item, the arrow keys move and wrap,
 * Enter runs the focused item, and Escape closes the menu without running any.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    for (const handler of [onEdit, onDuplicate, onExport, onDelete]) handler.mockClear();
    const trigger = canvas.getByRole("button", { name: "Row actions" });

    await userEvent.click(trigger);
    const menu = await findOpenPopup("menu");
    const exportItem = within(menu).getByRole("menuitem", { name: "Export" });
    await expect(exportItem).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(exportItem);
    await expect(onExport).not.toHaveBeenCalled();
    await userEvent.click(within(menu).getByRole("menuitem", { name: "Edit" }));
    await expect(onEdit).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());

    // Focus follows the highlight a moment after an arrow key, so each check waits for it.
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveFocus());
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(onDuplicate).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());

    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await findOpenPopup("menu");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
    await expect(onDelete).not.toHaveBeenCalled();
    await expect(onEdit).toHaveBeenCalledOnce();
  },
};

/**
 * The open menu in the dark theme, left open so the accessibility check reads its colours, the red of the
 * destructive item included.
 */
export const OpenInDarkTheme: Story = {
  tags: ["!autodocs"],
  globals: { theme: "dark" },
  // While a menu is open, Base UI keeps two focus guards at its edges that are aria-hidden yet take focus, to
  // keep Tab inside it. That is by design, so this story leaves that one rule out.
  parameters: { a11y: { config: { rules: [{ id: "aria-hidden-focus", enabled: false }] } } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Row actions" }));
    await expect(await findOpenPopup("menu")).toBeVisible();
  },
};

/** The chosen sort is ticked; choosing another closes the menu, shows it on the button and ticks it next time. */
export const RadioInteractions: Story = {
  ...RadioChoices,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Sort: Name" });
    await userEvent.click(trigger);
    const menu = await findOpenPopup("menu");
    await expect(within(menu).getByRole("group", { name: "Sort by" })).toBeVisible();
    await expect(within(menu).getByRole("menuitemradio", { name: "Name" })).toBeChecked();
    await userEvent.click(within(menu).getByRole("menuitemradio", { name: "Date created" }));
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await expect(trigger).toHaveTextContent("Sort: Date created");

    await userEvent.click(trigger);
    const reopened = await findOpenPopup("menu");
    await expect(within(reopened).getByRole("menuitemradio", { name: "Date created" })).toBeChecked();
    await expect(within(reopened).getByRole("menuitemradio", { name: "Name" })).not.toBeChecked();
  },
};

/** A menu can nest one: the arrow keys open it (toward the end edge) and close it (toward the start edge). */
export const Submenu: Story = {
  args: {
    children: (
      <>
        <MenuItem>Open</MenuItem>
        <MenuSubmenu label="Share">
          <MenuItem>Copy link</MenuItem>
          <MenuItem>Email</MenuItem>
        </MenuSubmenu>
      </>
    ),
  },
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Row actions" }));
    await findOpenPopup("menu");
    await userEvent.click(await screen.findByRole("menuitem", { name: "Share" }));
    const copy = await screen.findByRole("menuitem", { name: "Copy link" });
    await waitFor(() => expect(copy).toBeVisible());
  },
};

/** Options that are on or off stay open while they are set; a group puts a small heading over its items; a link item is a real link. */
export const CheckboxLinkAndGroup: Story = {
  args: {
    children: (
      <>
        <MenuGroup label="View">
          <MenuCheckboxItem checked onCheckedChange={() => undefined}>
            Show grid
          </MenuCheckboxItem>
          <MenuCheckboxItem checked={false} onCheckedChange={() => undefined}>
            Word wrap
          </MenuCheckboxItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuLinkItem href="#settings">Settings</MenuLinkItem>
      </>
    ),
  },
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Row actions" }));
    const menu = await findOpenPopup("menu");
    await expect(within(menu).getByRole("menuitemcheckbox", { name: "Show grid" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(within(menu).getByRole("menuitemcheckbox", { name: "Word wrap" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    await expect(within(menu).getByRole("menuitem", { name: "Settings" })).toHaveAttribute("href", "#settings");
  },
};
