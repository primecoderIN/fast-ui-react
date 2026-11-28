import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import { Button, ResizablePanels, type ResizablePanel } from "@/design-system";
import { readingKeys } from "../keyboard";

const Pane = ({ children }: { children: string }) => <div className="p-4 text-body-sm text-fg-body">{children}</div>;

const PANELS: readonly ResizablePanel[] = [
  { id: "list", content: <Pane>Inbox</Pane>, defaultSize: 30, minSize: 15 },
  { id: "detail", content: <Pane>Message</Pane> },
];

const labels = { resize: (index: number) => `Resize panels ${String(index + 1)} and ${String(index + 2)}` };

/** Waits two frames, so a change a window listener made has rendered before a check that nothing changed. */
const settle = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        resolve();
      });
    });
  });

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
        <code className="text-caption text-fg-secondary">
          sizes: {JSON.stringify(sizes.map((size) => Math.round(size)))}
        </code>
      </div>
    );
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-160">
        <Story />
      </div>
    ),
  ],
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
    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: divider, coords: { clientX: x, clientY: y } },
      { coords: { clientX: x + shift, clientY: y } },
      { keys: "[/MouseLeft]" },
    ]);
    const now = Number(divider.getAttribute("aria-valuenow"));
    await expect(now).toBeGreaterThanOrEqual(48);
    await expect(now).toBeLessThanOrEqual(52);
    // Once the button is up, moving the pointer no longer drags.
    await userEvent.pointer({ coords: { clientX: x, clientY: y } });
    await settle();
    await expect(divider).toHaveAttribute("aria-valuenow", String(now));
  },
};

/**
 * Only the main button drags: a right click does not. A drag follows only the pointer that started it (not a second
 * finger), and ends when the browser cancels the pointer.
 */
export const DragEndInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const divider = canvas.getByRole("separator");
    const at = divider.getBoundingClientRect();
    const x = at.left + at.width / 2;
    const y = at.top + at.height / 2;
    const shift = 100 * (document.documentElement.dir === "rtl" ? -1 : 1);
    const pointer = (type: string, pointerId: number, clientX: number, button = 0) =>
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId,
        isPrimary: pointerId === 7,
        button,
        clientX,
        clientY: y,
      });

    await userEvent.pointer([
      { keys: "[MouseRight>]", target: divider, coords: { clientX: x, clientY: y } },
      { coords: { clientX: x + shift, clientY: y } },
      { keys: "[/MouseRight]" },
    ]);
    await settle();
    await expect(divider).toHaveAttribute("aria-valuenow", "30");

    divider.dispatchEvent(pointer("pointerdown", 7, x));
    window.dispatchEvent(pointer("pointermove", 8, x + shift));
    await settle();
    await expect(divider).toHaveAttribute("aria-valuenow", "30");
    window.dispatchEvent(pointer("pointermove", 7, x + shift));
    await waitFor(() => expect(divider).not.toHaveAttribute("aria-valuenow", "30"));
    const moved = divider.getAttribute("aria-valuenow") ?? "";

    divider.dispatchEvent(pointer("pointercancel", 7, x + shift));
    window.dispatchEvent(pointer("pointermove", 7, x));
    await settle();
    await expect(divider).toHaveAttribute("aria-valuenow", moved);
  },
};

/** A panel added later takes its `defaultSize`, and the panels that were there make room for it. */
export const AddingPanels: Story = {
  tags: ["!autodocs"],
  render: function Render(args) {
    const [three, setThree] = useState(false);
    const panels = three ? [...PANELS, { id: "preview", content: <Pane>Preview</Pane>, defaultSize: 25 }] : PANELS;
    return (
      <div className="flex flex-col gap-3">
        <Button
          size="small"
          className="self-start"
          onClick={() => {
            setThree(!three);
          }}
        >
          {three ? "Remove the preview" : "Add a preview"}
        </Button>
        <div className="h-64 w-full rounded-md border border-line">
          <ResizablePanels {...args} panels={panels} />
        </div>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("separator")).toHaveAttribute("aria-valuenow", "30");
    await userEvent.click(canvas.getByRole("button", { name: "Add a preview" }));
    const dividers = canvas.getAllByRole("separator");
    await expect(dividers).toHaveLength(2);
    // 30, 70 and the new 25 are scaled to add up to 100: 24, 56 and 20.
    await expect(dividers[0]).toHaveAttribute("aria-valuenow", "24");
    await expect(dividers[1]).toHaveAttribute("aria-valuenow", "56");
    await userEvent.click(canvas.getByRole("button", { name: "Remove the preview" }));
    await expect(canvas.getByRole("separator")).toHaveAttribute("aria-valuenow", "30");
  },
};
