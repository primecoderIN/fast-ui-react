import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor } from "storybook/test";
import { FileText, Settings, Users } from "lucide-react";
import { Button, CommandPalette, type CommandGroup } from "@/design-system";
import { findOpenPopup } from "../popup";

const onNew = fn().mockName("New order");
const onSettings = fn().mockName("Settings");

const GROUPS: readonly CommandGroup[] = [
  {
    id: "create",
    label: "Create",
    items: [
      { id: "order", label: "New order", icon: <FileText />, shortcut: "Ctrl+N", onSelect: onNew },
      { id: "customer", label: "New customer", icon: <Users />, onSelect: fn() },
    ],
  },
  {
    id: "go",
    label: "Go to",
    items: [
      {
        id: "settings",
        label: "Settings",
        icon: <Settings />,
        keywords: ["preferences", "options"],
        onSelect: onSettings,
      },
      { id: "billing", label: "Billing", disabled: true, onSelect: fn() },
    ],
  },
];

// The app opens the palette (usually from a shortcut): the story has a button and can start open.
const meta = {
  title: "Patterns/CommandPalette",
  component: CommandPalette,
  args: {
    open: false,
    onOpenChange: fn(),
    groups: GROUPS,
    labels: { title: "Command palette", placeholder: "Type a command or search", noResults: "No results" },
  },
  render: function Render({ open: initial, onOpenChange, ...args }) {
    const [open, setOpen] = useState(initial);
    return (
      <>
        <Button
          onClick={() => {
            setOpen(true);
          }}
        >
          Open palette
        </Button>
        <CommandPalette
          {...args}
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            onOpenChange(next);
          }}
        />
      </>
    );
  },
} satisfies Meta<typeof CommandPalette>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The app opens the palette, here from a button; usually from a shortcut such as Ctrl or Cmd and K. */
export const Playground: Story = {};

/** Left open so the accessibility check reads the dialog: a dialog holding a combobox and its list. */
export const Open: Story = {
  args: { open: true },
  play: async () => {
    const dialog = await findOpenPopup("dialog", { name: "Command palette" });
    await expect(dialog).toBeVisible();
    await expect(screen.getByRole("combobox", { name: "Type a command or search" })).toBeVisible();
    await expect(screen.getAllByRole("option")).toHaveLength(4);
  },
};

/**
 * Left with nothing matching, so the accessibility check reads it: the list is hidden and a status outside it says
 * there are no results.
 */
export const NoResults: Story = {
  args: { open: true },
  play: async ({ userEvent }) => {
    await findOpenPopup("dialog", { name: "Command palette" });
    const input = screen.getByRole("combobox", { name: "Type a command or search" });
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.type(input, "zzzz");
    const status = screen.getByRole("status");
    await expect(status).toHaveTextContent("No results");
    await expect(status.closest("[role=listbox]")).toBeNull();
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await expect(input).not.toHaveAttribute("aria-activedescendant");
  },
};

/**
 * The same command may be in two groups, and an id may hold a space: each listing is an option of its own, and the
 * arrow keys reach both.
 */
export const RepeatedCommand: Story = {
  args: {
    open: true,
    groups: [
      { id: "recent", label: "Recent", items: [{ id: "new order", label: "New order", onSelect: onNew }] },
      { id: "create", label: "Create", items: [{ id: "new order", label: "New order", onSelect: onNew }] },
    ],
  },
  play: async ({ userEvent }) => {
    await findOpenPopup("dialog", { name: "Command palette" });
    const input = screen.getByRole("combobox", { name: "Type a command or search" });
    await waitFor(() => expect(input).toHaveFocus());
    const options = screen.getAllByRole("option", { name: /New order/ });
    await expect(options).toHaveLength(2);
    await expect(options[0]?.id).not.toBe(options[1]?.id);
    await expect(options[0]?.id).not.toMatch(/\s/);
    await expect(input).toHaveAttribute("aria-activedescendant", options[0]?.id);
    await userEvent.keyboard("{ArrowDown}");
    await expect(input).toHaveAttribute("aria-activedescendant", options[1]?.id);
    await expect(options[1]).toHaveAttribute("aria-selected", "true");
    await expect(options[0]).toHaveAttribute("aria-selected", "false");
  },
};

/** Enter on the app's button opens the palette with the focus in the search; Escape closes it and gives the focus back. */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const opener = canvas.getByRole("button", { name: "Open palette" });
    await userEvent.tab();
    await expect(opener).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await findOpenPopup("dialog", { name: "Command palette" });
    const input = screen.getByRole("combobox", { name: "Type a command or search" });
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.keyboard("{End}");
    await expect(screen.getByRole("option", { name: /Settings/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Home}");
    await expect(screen.getByRole("option", { name: /New order/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(opener).toHaveFocus());
  },
};

/** Typing narrows the list by label and by keywords; the arrow keys skip a disabled command; Enter runs one and closes. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open palette" }));
    await findOpenPopup("dialog", { name: "Command palette" });
    const input = screen.getByRole("combobox", { name: "Type a command or search" });
    await waitFor(() => expect(input).toHaveFocus());

    // "preferences" is a keyword of Settings, not part of its label.
    await userEvent.type(input, "prefer");
    await expect(screen.getAllByRole("option")).toHaveLength(1);
    await expect(screen.getByRole("option", { name: /Settings/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Enter}");
    await expect(onSettings).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

export const NavigationInteractions: Story = {
  tags: ["!autodocs"],
  args: { open: true },
  play: async ({ userEvent }) => {
    await findOpenPopup("dialog", { name: "Command palette" });
    const input = screen.getByRole("combobox", { name: "Type a command or search" });
    // The dialog moves the focus to the search field once it has appeared: the keys are pressed after that.
    await waitFor(() => expect(input).toHaveFocus());
    await expect(screen.getByRole("option", { name: /New order/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(screen.getByRole("option", { name: /Settings/ })).toHaveAttribute("aria-selected", "true");
    // Past the last command that can run (Billing is disabled) it comes round to the first.
    await userEvent.keyboard("{ArrowDown}");
    await expect(screen.getByRole("option", { name: /New order/ })).toHaveAttribute("aria-selected", "true");
    await expect(input).toHaveAttribute("aria-activedescendant", screen.getByRole("option", { name: /New order/ }).id);
    await userEvent.type(input, "zzzz");
    await expect(screen.getByText("No results")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};
