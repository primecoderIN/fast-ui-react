import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { Apple } from "lucide-react";
import { Combobox, type ComboboxOption } from "@/design-system";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const FRUIT: readonly ComboboxOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "grape", label: "Grape" },
  { value: "grapefruit", label: "Grapefruit" },
  { value: "mango", label: "Mango", disabled: true },
  { value: "pear", label: "Pear" },
];

// Controlled: the story keeps the chosen `value` and prints it under the box.
const meta = {
  title: "Patterns/Combobox",
  component: Combobox,
  args: {
    options: FRUIT,
    value: "",
    onValueChange: fn(),
    "aria-label": "Fruit",
    placeholder: "Choose a fruit",
    noMatchesLabel: "No fruit matches",
  },
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState(initial);
    return (
      <div className="flex flex-col gap-3">
        <Combobox
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
        />
        <code className="text-caption text-fg-secondary">value: "{value}"</code>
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
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** `value` is the chosen option's `value`; an empty string shows the placeholder. */
export const Playground: Story = {};

export const Chosen: Story = { args: { value: "pear" } };

export const WithIcon: Story = { args: { contentBefore: <Apple className="size-4 text-fg-tertiary" /> } };

export const Small: Story = { args: { size: "small" } };

/** `invalid` draws the box red and marks the input invalid; the message comes from the field around it. */
export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: "Fruit" })).toHaveAttribute("aria-invalid", "true");
  },
};

export const Disabled: Story = { args: { disabled: true, value: "banana" } };

/** Tab moves to the box; typing filters the list, the arrow keys move through it, Enter chooses, Escape closes it. */
export const Keyboard: Story = { ...keyboardFocus("input") };

/** Typing filters the list, a click chooses an option (a disabled one cannot be chosen), and no match says so. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("combobox", { name: "Fruit" });
    await userEvent.click(input);
    const list = await findOpenPopup("listbox");
    await expect(within(list).getAllByRole("option")).toHaveLength(6);
    await expect(within(list).getByRole("option", { name: "Mango" })).toHaveAttribute("aria-disabled", "true");

    await userEvent.type(input, "gra");
    await waitFor(() => expect(within(list).getAllByRole("option")).toHaveLength(2));
    await userEvent.click(within(list).getByRole("option", { name: "Grapefruit" }));
    await expect(input).toHaveValue("Grapefruit");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("grapefruit");
    await expect(canvas.getByText('value: "grapefruit"')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());

    await userEvent.clear(input);
    await userEvent.type(input, "zzz");
    await expect(await screen.findByText("No fruit matches")).toBeVisible();
  },
};

/** `resultsLabel` says how many options the typed text matches, in a polite status a screen reader announces. */
export const ResultCountInteractions: Story = {
  tags: ["!autodocs"],
  args: { resultsLabel: (count: number) => `${String(count)} fruits` },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("combobox", { name: "Fruit" });
    await userEvent.click(input);
    await findOpenPopup("listbox");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("6 fruits"));
    await userEvent.type(input, "gra");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("2 fruits"));
  },
};
