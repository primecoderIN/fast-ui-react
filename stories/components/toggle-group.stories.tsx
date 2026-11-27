import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Bold, Italic, Underline } from "lucide-react";
import { ToggleGroup } from "@/design-system";
import { keyboardFocus } from "../keyboard";

// Controlled: the story keeps the pressed values and prints them under the group.
const meta = {
  title: "Components/ToggleGroup",
  component: ToggleGroup,
  args: {
    "aria-label": "Text style",
    value: [],
    onValueChange: fn(),
    items: [
      { value: "bold", label: "Bold" },
      { value: "italic", label: "Italic" },
      { value: "underline", label: "Underline" },
    ],
  },
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState<readonly string[]>(initial);
    return (
      <div className="flex flex-col gap-3">
        <ToggleGroup
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
        />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
} satisfies Meta<typeof ToggleGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One item at a time: pressing another releases the first, and pressing the pressed item releases it. */
export const Playground: Story = { args: { value: ["bold"] } };

/** `multiple` lets any number of items stay pressed. */
export const Multiple: Story = { args: { multiple: true, value: ["bold", "italic"] } };

/** `hideLabel` shows the glyph alone; the label stays the item's accessible name. */
export const IconsOnly: Story = {
  args: {
    multiple: true,
    items: [
      { value: "bold", label: "Bold", icon: <Bold />, hideLabel: true },
      { value: "italic", label: "Italic", icon: <Italic />, hideLabel: true },
      { value: "underline", label: "Underline", icon: <Underline />, hideLabel: true },
    ],
  },
};

export const Small: Story = { args: { size: "small", value: ["italic"] } };

export const Disabled: Story = { args: { disabled: true, value: ["bold"] } };

/** Tab enters the group; the arrow keys move between the items; Space or Enter presses. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** One at a time by default, and a pressed item can be released. */
export const SingleInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const bold = canvas.getByRole("button", { name: "Bold" });
    const italic = canvas.getByRole("button", { name: "Italic" });
    await userEvent.click(bold);
    await expect(canvas.getByText('value: ["bold"]')).toBeVisible();
    await userEvent.click(italic);
    await expect(bold).toHaveAttribute("aria-pressed", "false");
    await expect(italic).toHaveAttribute("aria-pressed", "true");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["italic"]);
    await userEvent.click(italic);
    await expect(canvas.getByText("value: []")).toBeVisible();
  },
};

/** With `multiple` the items are pressed independently. */
export const MultipleInteractions: Story = {
  ...Multiple,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Underline" }));
    await expect(canvas.getByText('value: ["bold","italic","underline"]')).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Bold" }));
    await expect(canvas.getByText('value: ["italic","underline"]')).toBeVisible();
  },
};

/** The item with the keyboard focus is drawn over every other, a pressed one too, so no neighbour covers its focus ring. */
export const FocusRingInteractions: Story = {
  tags: ["!autodocs"],
  args: { value: ["italic"] },
  play: async ({ canvas, userEvent }) => {
    const layer = (element: Element) => Number.parseInt(getComputedStyle(element).zIndex, 10) || 0;
    await userEvent.tab();
    const focused = document.activeElement;
    if (!focused) throw new Error("Tab did not focus an item");
    for (const item of canvas.getAllByRole("button").filter((button) => button !== focused)) {
      await expect(layer(focused)).toBeGreaterThan(layer(item));
    }
  },
};
