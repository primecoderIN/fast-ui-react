import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { AlignLeft, Bold, Italic, Link2, Underline } from "lucide-react";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "@/design-system";
import { readingKeys } from "../keyboard";

const onLink = fn().mockName("Link");

// The bold and italic buttons stay on, so the story keeps their state.
const meta = {
  title: "Patterns/Toolbar",
  component: Toolbar,
  args: { "aria-label": "Text formatting", children: null },
  render: function Render(args) {
    const [bold, setBold] = useState(false);
    const [italic, setItalic] = useState(false);
    return (
      <Toolbar {...args}>
        <ToolbarButton
          icon={<Bold />}
          aria-label="Bold"
          pressed={bold}
          onClick={() => {
            setBold(!bold);
          }}
        />
        <ToolbarButton
          icon={<Italic />}
          aria-label="Italic"
          pressed={italic}
          onClick={() => {
            setItalic(!italic);
          }}
        />
        <ToolbarButton icon={<Underline />} aria-label="Underline" pressed={false} disabled />
        <ToolbarSeparator />
        <ToolbarButton icon={<AlignLeft />} aria-label="Align left" />
        <ToolbarButton icon={<Link2 />} onClick={onLink}>
          Link
        </ToolbarButton>
      </Toolbar>
    );
  },
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("toolbar", { name: "Text formatting" })).toBeVisible();
  },
};

/** Tab enters the toolbar at its first button (one stop in the Tab order); the arrow keys move along it. */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Bold" })).toHaveFocus();
    await userEvent.keyboard(readingKeys().next);
    await expect(canvas.getByRole("button", { name: "Italic" })).toHaveFocus();
    // A disabled button stays reachable (`aria-disabled`), so a person can find out it is there.
    await userEvent.keyboard(readingKeys().next);
    await expect(canvas.getByRole("button", { name: "Underline" })).toHaveFocus();
    await userEvent.keyboard(readingKeys().next);
    await expect(canvas.getByRole("button", { name: "Align left" })).toHaveFocus();
  },
};

/** A button that stays on is `aria-pressed`; one that acts calls its handler. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const bold = canvas.getByRole("button", { name: "Bold" });
    await expect(bold).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(bold);
    await expect(bold).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Link" }));
    await expect(onLink).toHaveBeenCalled();
  },
};
