import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { ResizablePanels, type ResizablePanel } from "@/design-system";
import { readingKeys } from "../keyboard";

const Pane = ({ children }: { children: string }) => <div className="p-4 text-body-sm text-fg-body">{children}</div>;

const PANELS: readonly ResizablePanel[] = [
  { id: "list", content: <Pane>Inbox</Pane>, defaultSize: 30, minSize: 15 },
  { id: "detail", content: <Pane>Message</Pane> },
];

const labels = { resize: (index: number) => `Resize panels ${String(index + 1)} and ${String(index + 2)}` };

// Controlled: the story keeps the sizes and prints them under the panels.
const meta = {
  title: "Patterns/ResizablePanels",
  component: ResizablePanels,
  args: { panels: PANELS, labels, "aria-label": "Mail", onSizesChange: fn() },
  render: function Render({ onSizesChange, ...args }) {
    const [sizes, setSizes] = useState<readonly number[]>([]);
    return (
      <div className="flex flex-col gap-3">
        <div className="h-64 w-full rounded-md border border-line">
          <ResizablePanels
            {...args}
            onSizesChange={(next) => {
              setSizes(next);
              onSizesChange?.(next);
            }}
          />
        </div>
        <code className="text-caption text-fg-secondary">sizes: {JSON.stringify(sizes.map((size) => Math.round(size)))}</code>
      </div>
    );
  },
  decorators: [(Story) => <div className="w-full max-w-160"><Story /></div>],
} satisfies Meta<typeof ResizablePanels>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The first panel starts at 30%, the second takes the rest; the divider is a focusable separator with a value. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    const divider = canvas.getByRole("separator", { name: "Resize panels 1 and 2" });
    await expect(divider).toHaveAttribute("aria-valuenow", "30");
    await expect(divider).toHaveAttribute("aria-valuemin", "15");
    await expect(divider).toHaveAttribute("aria-valuemax", "90");
    await expect(divider).toHaveAttribute("aria-orientation", "vertical");
  },
};

export const Stacked: Story = {
  args: { orientation: "vertical" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal");
  },
};

export const ThreePanels: Story = {
  args: {
    panels: [
      { id: "a", content: <Pane>Folders</Pane>, defaultSize: 20 },
      { id: "b", content: <Pane>List</Pane>, defaultSize: 30 },
      { id: "c", content: <Pane>Message</Pane> },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("separator")).toHaveLength(2);
  },
};

/** The arrow keys move the divider by 1% (10% with Shift), the way the page reads; Home and End go to the least and most. */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const divider = canvas.getByRole("separator");
    divider.focus();
    await userEvent.keyboard(readingKeys().next);
    await expect(divider).toHaveAttribute("aria-valuenow", "31");
    await expect(args.onSizesChange).toHaveBeenLastCalledWith([31, 69]);
    await userEvent.keyboard(`{Shift>}${readingKeys().next}{/Shift}`);
    await expect(divider).toHaveAttribute("aria-valuenow", "41");
    await userEvent.keyboard(readingKeys().previous);
    await expect(divider).toHaveAttribute("aria-valuenow", "40");
    await userEvent.keyboard("{End}");
    await expect(divider).toHaveAttribute("aria-valuenow", "90");
    await userEvent.keyboard("{Home}");
    await expect(divider).toHaveAttribute("aria-valuenow", "15");
  },
};

/** Dragging the divider moves it by the share of the width the pointer travelled. */
export const DragInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const divider = canvas.getByRole("separator");
    const box = canvasElement.querySelector<HTMLElement>('[role="group"]')?.getBoundingClientRect();
    const at = divider.getBoundingClientRect();
    if (!box) throw new Error("No panels");
    const x = at.left + at.width / 2;
    const y = at.top + at.height / 2;
    // A fifth of the width to the end edge, the way the page reads.
    const shift = (box.width / 5) * (document.documentElement.dir === "rtl" ? -1 : 1);
    await userEvent.pointer([{ keys: "[MouseLeft>]", target: divider, coords: { clientX: x, clientY: y } }, { coords: { clientX: x + shift, clientY: y } }, { keys: "[/MouseLeft]" }]);
    const now = Number(divider.getAttribute("aria-valuenow"));
    await expect(now).toBeGreaterThanOrEqual(48);
    await expect(now).toBeLessThanOrEqual(52);
  },
};
