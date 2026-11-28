import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { Building2 } from "lucide-react";
import { TreeSelect, type TreeSelectOption } from "@/design-system";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const ORGANIZATIONS: readonly TreeSelectOption[] = [
  { id: "1", label: "Acme Inc" },
  { id: "11", label: "Acme North", parentId: "1" },
  { id: "12", label: "Acme South", parentId: "1" },
  { id: "2", label: "Globex" },
  { id: "21", label: "Globex Labs", parentId: "2" },
  { id: "3", label: "Initech" },
];

const meta = {
  title: "Patterns/TreeSelect",
  component: TreeSelect,
  args: {
    options: ORGANIZATIONS,
    value: null,
    onValueChange: fn(),
    "aria-label": "Organization",
    placeholder: "Choose an organization",
    noMatchesLabel: "No organization matches",
    size: "medium",
    invalid: false,
    disabled: false,
    contentBefore: <Building2 className="size-4 text-fg-tertiary" />,
  },
  // Controlled: the story keeps the chosen id.
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState(initial);
    return (
      <TreeSelect
        {...args}
        value={value}
        onValueChange={(id) => {
          setValue(id);
          onValueChange(id);
        }}
      />
    );
  },
  decorators: [
    (Story) => (
      <div className="max-w-90 pb-70">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TreeSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Children are indented under their parent. Typing "north" keeps Acme Inc with only Acme North;
 * typing "acme" keeps the parent with all its children. In a form, use FormTreeSelectField; on its own,
 * name it with `aria-label` (or `id` and a `<label htmlFor>`).
 */
export const Playground: Story = {};

/** A chosen option: the input shows its label. */
export const WithValue: Story = {
  args: { value: "11" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: "Organization" })).toHaveValue("Acme North");
  },
};

/** `disabled` greys the box out; it cannot be focused or opened. */
export const Disabled: Story = {
  args: { disabled: true, value: "2" },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Organization" });
    await expect(input).toBeDisabled();
    await expect(input).toHaveValue("Globex");
  },
};

/** `invalid` draws the box red and marks the input invalid. */
export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: "Organization" })).toHaveAttribute("aria-invalid", "true");
  },
};

/** Typing filters the list. The arrow keys move through it, Enter chooses the highlighted option and Escape closes the list. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/**
 * Typing filters the list and keeps a match's parent; choosing an option sets the value. A child's option is
 * described by its parent's name, so a screen reader says which parent it is under.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole("combobox", { name: "Organization" });
    await userEvent.type(input, "north");
    const listbox = await findOpenPopup("listbox");
    await expect(listbox).toHaveAccessibleName("Organization");
    const list = within(listbox);
    await expect(list.getAllByRole("option")).toHaveLength(2);
    await expect(list.getByRole("option", { name: "Acme Inc" })).toBeVisible();
    await expect(list.getByRole("option", { name: "Acme Inc" })).not.toHaveAccessibleDescription();
    await expect(list.getByRole("option", { name: "Acme North" })).toHaveAccessibleDescription("Acme Inc");
    await userEvent.click(list.getByRole("option", { name: "Acme North" }));
    await expect(input).toHaveValue("Acme North");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("11");
  },
};

/** `resultsLabel` says how many options are listed for the typed text, in a polite status a screen reader announces. */
export const ResultCountInteractions: Story = {
  tags: ["!autodocs"],
  args: { resultsLabel: (count: number) => `${String(count)} organizations` },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("combobox", { name: "Organization" }), "north");
    await findOpenPopup("listbox");
    // Acme North, and Acme Inc above it.
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("2 organizations"));
  },
};

/**
 * A matching parent keeps all its children. An option whose parent is not in the list is a root of its own.
 * Text that matches nothing says so, and Escape gives the input back the chosen option's label.
 */
export const FilterInteractions: Story = {
  tags: ["!autodocs"],
  args: { options: [...ORGANIZATIONS, { id: "41", label: "Umbrella Labs", parentId: "4" }], value: "3" },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("combobox", { name: "Organization" });
    await expect(input).toHaveValue("Initech");

    await userEvent.click(input);
    await userEvent.keyboard("acme");
    let list = within(await findOpenPopup("listbox"));
    await expect(list.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Acme Inc",
      "Acme North",
      "Acme South",
    ]);

    await userEvent.clear(input);
    await userEvent.keyboard("labs");
    list = within(await findOpenPopup("listbox"));
    await expect(list.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Globex",
      "Globex Labs",
      "Umbrella Labs",
    ]);

    await userEvent.clear(input);
    await userEvent.keyboard("zzz");
    await waitFor(() => expect(screen.getByText("No organization matches")).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(input).toHaveValue("Initech"));
  },
};
