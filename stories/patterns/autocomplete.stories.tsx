import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { Search } from "lucide-react";
import { Autocomplete } from "@/design-system";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const CITIES = ["Amsterdam", "Athens", "Berlin", "Brussels", "Budapest", "Copenhagen", "Dublin", "Lisbon", "London"];

// Controlled: the story keeps the text and prints it under the box.
const meta = {
  title: "Patterns/Autocomplete",
  component: Autocomplete,
  args: {
    suggestions: CITIES,
    value: "",
    onValueChange: fn(),
    "aria-label": "City",
    placeholder: "Start typing a city",
  },
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState(initial);
    return (
      <div className="flex flex-col gap-3">
        <Autocomplete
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
} satisfies Meta<typeof Autocomplete>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The text may be anything; the list only offers to complete it. */
export const Playground: Story = {};

export const WithIcon: Story = { args: { contentBefore: <Search className="size-4 text-fg-tertiary" /> } };

/** `noMatchesLabel` fills the list when nothing matches; without it the list stays closed. */
export const WithNoMatchesText: Story = { args: { noMatchesLabel: "No suggestion" } };

export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: "City" })).toHaveAttribute("aria-invalid", "true");
  },
};

export const Disabled: Story = { args: { disabled: true, value: "Lisbon" } };

/** Tab moves to the box; the arrow keys move through the suggestions, Enter takes one, Escape closes the list. */
export const Keyboard: Story = { ...keyboardFocus("input") };

/** Typing lists the suggestions that contain it, and a click takes one. Text that matches none stays as typed. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("combobox", { name: "City" });
    await userEvent.type(input, "li");
    const list = await findOpenPopup("listbox");
    // Berlin, Dublin and Lisbon contain "li".
    await waitFor(() => expect(within(list).getAllByRole("option")).toHaveLength(3));
    await userEvent.click(within(list).getByRole("option", { name: "Lisbon" }));
    await expect(input).toHaveValue("Lisbon");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("Lisbon");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());

    await userEvent.clear(input);
    await userEvent.type(input, "Gotham");
    await expect(input).toHaveValue("Gotham");
    await expect(canvas.getByText('value: "Gotham"')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  },
};

/** `resultsLabel` says how many suggestions the typed text matches, in a polite status a screen reader announces. */
export const ResultCountInteractions: Story = {
  tags: ["!autodocs"],
  args: { resultsLabel: (count: number) => `${String(count)} cities` },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox", { name: "City" }), "li");
    await findOpenPopup("listbox");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("3 cities"));
  },
};
