import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { MultiSelect, type ComboboxOption } from "@/design-system";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const TEAMS: readonly ComboboxOption[] = [
  { value: "design", label: "Design" },
  { value: "engineering", label: "Engineering" },
  { value: "marketing", label: "Marketing" },
  { value: "support", label: "Support" },
  { value: "finance", label: "Finance", disabled: true },
];

// Controlled: the story keeps the chosen values and prints them under the box.
const meta = {
  title: "Patterns/MultiSelect",
  component: MultiSelect,
  args: {
    options: TEAMS,
    value: [],
    onValueChange: fn(),
    "aria-label": "Teams",
    placeholder: "Choose teams",
    labels: { noMatches: "No team matches", remove: (label: string) => `Remove ${label}` },
  },
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState<readonly string[]>(initial);
    return (
      <div className="flex flex-col gap-3">
        <MultiSelect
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
      <div className="max-w-90 pb-70">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MultiSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The box grows onto more lines as chips are added. */
export const Chosen: Story = { args: { value: ["design", "engineering", "marketing", "support"] } };

export const Small: Story = { args: { size: "small", value: ["design"] } };

export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: "Teams" })).toHaveAttribute("aria-invalid", "true");
  },
};

export const Disabled: Story = { args: { disabled: true, value: ["design"] } };

/** Tab moves to the box. Typing filters the list; the arrow keys and Enter add an option; Backspace in the empty input removes the last chip. */
export const Keyboard: Story = { ...keyboardFocus("input") };

/** Options are added one after another, a chip's button removes it, and the typed text filters the list. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("combobox", { name: "Teams" });
    await userEvent.click(input);
    const list = await findOpenPopup("listbox");
    await userEvent.click(within(list).getByRole("option", { name: "Design" }));
    await userEvent.click(within(list).getByRole("option", { name: "Support" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["design", "support"]);
    await expect(canvas.getByText('value: ["design","support"]')).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Remove Design" })).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Remove Design" }));
    await expect(canvas.getByText('value: ["support"]')).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Remove Design" })).not.toBeInTheDocument();

    await userEvent.type(input, "zzz");
    await expect(await screen.findByText("No team matches")).toBeVisible();
    await userEvent.clear(input);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  },
};

/** The chips and the value keep the order the options were chosen in, not the list's. */
export const OrderInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Teams" }));
    const list = await findOpenPopup("listbox");
    await userEvent.click(within(list).getByRole("option", { name: "Support" }));
    await userEvent.click(within(list).getByRole("option", { name: "Design" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["support", "design"]);
    await expect(canvas.getByText('value: ["support","design"]')).toBeVisible();
    const removes = canvas
      .getAllByRole("button", { name: /^Remove / })
      .map((button) => button.getAttribute("aria-label"));
    await expect(removes).toEqual(["Remove Support", "Remove Design"]);
  },
};
