import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { FileText, MoreHorizontal } from "lucide-react";
import { Button, List, type ListItem } from "@/design-system";

/** A link that goes nowhere: a click in a story must not change the page's address. */
const stay = (href: string) => (
  // oxlint-disable-next-line jsx-a11y/anchor-has-content -- Base UI render prop injects link children at runtime
  <a
    href={href}
    onClick={(event) => {
      event.preventDefault();
    }}
  />
);

const EMPTY_VALUES: readonly string[] = [];

const icon = <FileText className="size-5 text-fg-secondary" />;
const ITEMS: readonly ListItem[] = [
  { id: "ada", primary: "Ada Lovelace", secondary: "ada@example.com", leading: icon },
  { id: "grace", primary: "Grace Hopper", secondary: "grace@example.com", leading: icon },
  { id: "alan", primary: "Alan Turing", secondary: "alan@example.com", leading: icon, disabled: true },
];

// Controlled where rows can be chosen: the story keeps the `id`s and prints them under the list.
const meta = {
  title: "Patterns/List",
  component: List,
  args: { "aria-label": "People", items: ITEMS, onValueChange: fn() },
  render: function Render({ value: initial = EMPTY_VALUES, onValueChange, ...args }) {
    const [value, setValue] = useState<readonly string[]>(initial);
    return (
      <div className="flex flex-col gap-3">
        <List
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange?.(next);
          }}
        />
        {args.selection && args.selection !== "none" ? (
          <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
        ) : null}
      </div>
    );
  },
  decorators: [
    (Story) => (
      <div className="max-w-100 rounded-lg border border-line bg-surface">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("list", { name: "People" })).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
  },
};

/** `trailing` sits at the end of the row, outside its link or choice, so it can be a button. */
export const WithActions: Story = {
  args: {
    items: ITEMS.map((item) => ({
      ...item,
      trailing: (
        <Button
          variant="icon"
          size="small"
          aria-label={`More about ${typeof item.primary === "string" ? item.primary : item.id}`}
          icon={<MoreHorizontal />}
        />
      ),
    })),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("button", { name: /^More about/ })).toHaveLength(3);
  },
};

/** A row with `href` (or `render`, the app's router link) is a link. */
export const Links: Story = {
  args: {
    items: ITEMS.map(({ id, primary, secondary, leading, disabled }) => ({
      id,
      primary,
      secondary,
      leading,
      disabled,
      render: stay(`#${id}`),
    })),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /Ada Lovelace/ })).toHaveAttribute("href", "#ada");
  },
};

/** `selection="multiple"`: each row is a checkbox, and clicking anywhere on the row toggles it. */
export const MultipleSelection: Story = {
  args: { selection: "multiple", value: ["ada"] },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole("checkbox", { name: /Ada Lovelace/ })).toBeChecked();
    await userEvent.click(canvas.getByText("Grace Hopper"));
    await expect(canvas.getByText('value: ["ada","grace"]')).toBeVisible();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["ada", "grace"]);
    await userEvent.click(canvas.getByText("Ada Lovelace"));
    await expect(canvas.getByText('value: ["grace"]')).toBeVisible();
    await expect(canvas.getByRole("checkbox", { name: /Alan Turing/ })).toHaveAttribute("aria-disabled", "true");
  },
};

/** `selection="single"`: the rows are radio buttons, so the arrow keys move and choose. */
export const SingleSelection: Story = {
  args: { selection: "single", value: ["ada"] },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("radiogroup", { name: "People" })).toBeVisible();
    await expect(canvas.getByRole("radio", { name: /Ada Lovelace/ })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: /Grace Hopper/ }));
    await expect(canvas.getByText('value: ["grace"]')).toBeVisible();
    await expect(canvas.getByRole("radio", { name: /Alan Turing/ })).toHaveAttribute("aria-disabled", "true");
  },
};

export const WithoutDividers: Story = { args: { dividers: false } };
