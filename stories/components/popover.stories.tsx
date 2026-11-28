import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor, within } from "storybook/test";
import { Columns3 } from "lucide-react";
import { Button, CheckboxBox, Popover } from "@/design-system";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const COLUMNS = ["Name", "Owner", "Status", "Created", "Updated", "Size"];

const meta = {
  title: "Components/Popover",
  component: Popover,
  args: {
    trigger: <Button icon={<Columns3 />}>Columns</Button>,
    "aria-label": "Choose columns",
    align: "start",
    className: "w-56",
    children: null,
  },
  // The column chooser: a heading and a checkbox per column, which the story keeps.
  render: function Render(args) {
    const [shown, setShown] = useState<readonly string[]>(COLUMNS);
    return (
      <Popover {...args}>
        <p className="px-2 pt-1 pb-2 text-caption text-fg-secondary">Shown columns</p>
        {COLUMNS.map((column) => (
          <label
            key={column}
            className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-body-sm text-fg-body hover:bg-subtle"
          >
            <CheckboxBox
              checked={shown.includes(column)}
              onCheckedChange={(checked) => {
                setShown((current) => (checked ? [...current, column] : current.filter((c) => c !== column)));
              }}
            />
            {column}
          </label>
        ))}
      </Popover>
    );
  },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Enter or Space opens the panel and moves focus into it. Escape, or a click outside, closes it and returns focus to the button. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** A click opens the panel with focus inside it, a checkbox in it works, and Escape closes it with focus back on the button. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Columns" });
    await userEvent.click(trigger);
    const panel = await findOpenPopup("dialog", { name: "Choose columns" });
    await waitFor(() => expect(panel.contains(document.activeElement)).toBe(true));
    const owner = within(panel).getByRole("checkbox", { name: "Owner" });
    await userEvent.click(owner);
    await expect(owner).not.toBeChecked();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  },
};
