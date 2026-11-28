import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { Cascader, type CascaderOption } from "@/design-system";
import { keyboardFocus, readingKeys } from "../keyboard";
import { findOpenPopup } from "../popup";

const OPTIONS: readonly CascaderOption[] = [
  {
    value: "europe",
    label: "Europe",
    children: [
      {
        value: "germany",
        label: "Germany",
        children: [
          { value: "berlin", label: "Berlin" },
          { value: "munich", label: "Munich" },
        ],
      },
      { value: "france", label: "France", children: [{ value: "paris", label: "Paris" }] },
    ],
  },
  {
    value: "asia",
    label: "Asia",
    children: [{ value: "japan", label: "Japan", children: [{ value: "tokyo", label: "Tokyo" }] }],
  },
  { value: "antarctica", label: "Antarctica", disabled: true },
];

// Controlled: the story keeps the path and prints it under the button.
const meta = {
  title: "Patterns/Cascader",
  component: Cascader,
  args: {
    options: OPTIONS,
    value: [],
    onValueChange: fn(),
    "aria-label": "Location",
    labels: { choose: "Choose a location", column: (level: number) => `Level ${String(level)}` },
  },
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState<readonly string[]>(initial);
    return (
      <div className="flex flex-col gap-3">
        <Cascader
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
  decorators: [
    (Story) => (
      <div className="max-w-90 pb-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Cascader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Chosen: Story = {
  args: { value: ["europe", "germany", "berlin"] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Location: Europe / Germany / Berlin" })).toBeVisible();
  },
};

export const Invalid: Story = { args: { invalid: true } };

export const Disabled: Story = { args: { disabled: true } };

/** Enter or Space opens the columns with focus on the chosen step. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** Each step opens its children in a column beside it; a last step ends the choice and closes the panel. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Location: Choose a location" }));
    const panel = await findOpenPopup("dialog", { name: "Choose a location" });
    await expect(within(panel).getAllByRole("listbox")).toHaveLength(1);
    await userEvent.click(within(panel).getByRole("option", { name: "Europe" }));
    await expect(within(panel).getByRole("listbox", { name: "Level 2" })).toBeVisible();
    // The line between two columns is on the end side of the first, whichever way the page runs.
    const first = getComputedStyle(within(panel).getByRole("listbox", { name: "Level 1" }));
    await expect(first.borderInlineEndWidth).toBe("1px");
    await expect(first.borderInlineStartWidth).toBe("0px");
    await userEvent.click(within(panel).getByRole("option", { name: "Germany" }));
    await expect(within(panel).getByRole("listbox", { name: "Level 3" })).toBeVisible();
    await userEvent.click(within(panel).getByRole("option", { name: "Berlin" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["europe", "germany", "berlin"]);
    await expect(canvas.getByText('value: ["europe","germany","berlin"]')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByRole("button", { name: "Location: Europe / Germany / Berlin" })).toBeVisible();
  },
};

/** The up and down keys move in a column, the key toward the end edge opens a step and goes in, the other comes out; Enter chooses a last step. */
export const KeyboardInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const { next, previous } = readingKeys();
    await userEvent.click(canvas.getByRole("button", { name: "Location: Choose a location" }));
    await findOpenPopup("dialog", { name: "Choose a location" });
    await waitFor(() => expect(screen.getByRole("option", { name: "Europe" })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await expect(screen.getByRole("option", { name: "Asia" })).toHaveFocus();
    // The disabled option is skipped.
    await userEvent.keyboard("{ArrowDown}");
    await expect(screen.getByRole("option", { name: "Asia" })).toHaveFocus();
    await userEvent.keyboard(next);
    await waitFor(() => expect(screen.getByRole("option", { name: "Japan" })).toHaveFocus());
    await userEvent.keyboard(previous);
    await waitFor(() => expect(screen.getByRole("option", { name: "Asia" })).toHaveFocus());
    await userEvent.keyboard(next);
    await userEvent.keyboard(next);
    await waitFor(() => expect(screen.getByRole("option", { name: "Tokyo" })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText('value: ["asia","japan","tokyo"]')).toBeVisible();
  },
};
