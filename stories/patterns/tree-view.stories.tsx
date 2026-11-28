import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { File, Folder } from "lucide-react";
import { TreeView, type TreeViewItem } from "@/design-system";
import { readingKeys } from "../keyboard";

const ITEMS: readonly TreeViewItem[] = [
  {
    id: "src",
    label: "src",
    icon: <Folder />,
    children: [
      {
        id: "components",
        label: "components",
        icon: <Folder />,
        children: [
          { id: "button", label: "Button.tsx", icon: <File /> },
          { id: "tabs", label: "Tabs.tsx", icon: <File /> },
        ],
      },
      { id: "index", label: "index.ts", icon: <File /> },
    ],
  },
  { id: "docs", label: "docs", icon: <Folder />, children: [{ id: "intro", label: "intro.md", icon: <File /> }] },
  { id: "readme", label: "README.md", icon: <File /> },
  { id: "secret", label: "secret.txt", icon: <File />, disabled: true },
];

// Controlled for the chosen item: the story keeps it and prints it under the tree.
const meta = {
  title: "Patterns/TreeView",
  component: TreeView,
  args: { "aria-label": "Files", items: ITEMS, onSelectedChange: fn() },
  render: function Render({ selected: initial = null, onSelectedChange, ...args }) {
    const [selected, setSelected] = useState<string | null>(initial);
    return (
      <div className="flex flex-col gap-3">
        <TreeView
          {...args}
          selected={selected}
          onSelectedChange={(id) => {
            setSelected(id);
            onSelectedChange?.(id);
          }}
        />
        <code className="text-caption text-fg-secondary">selected: {JSON.stringify(selected)}</code>
      </div>
    );
  },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TreeView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("tree", { name: "Files" })).toBeVisible();
    await expect(canvas.getAllByRole("treeitem")).toHaveLength(4);
    await expect(canvas.getByRole("treeitem", { name: /src/ })).toHaveAttribute("aria-expanded", "false");
  },
};

/** `defaultExpanded` starts branches open; each item says its level, position and size to a screen reader. */
export const Expanded: Story = {
  args: { defaultExpanded: ["src", "components"], selected: "tabs" },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("treeitem")).toHaveLength(8);
    const tabs = canvas.getByRole("treeitem", { name: /Tabs.tsx/ });
    await expect(tabs).toHaveAttribute("aria-level", "3");
    await expect(tabs).toHaveAttribute("aria-posinset", "2");
    await expect(tabs).toHaveAttribute("aria-setsize", "2");
    await expect(tabs).toHaveAttribute("aria-selected", "true");
  },
};

/** The tree is one stop in the Tab order. Up and Down move through what is showing; the key toward the end edge opens a branch and then goes in, the one toward the start edge closes it and then goes out; Home and End; Enter chooses. */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const { next, previous } = readingKeys();
    await userEvent.tab();
    await expect(canvas.getByRole("treeitem", { name: /^src/ })).toHaveFocus();
    await userEvent.keyboard(next);
    await expect(canvas.getByRole("treeitem", { name: /^src/ })).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard(next);
    await expect(canvas.getByRole("treeitem", { name: /^components/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("treeitem", { name: /index.ts/ })).toHaveFocus();
    await userEvent.keyboard(previous);
    await expect(canvas.getByRole("treeitem", { name: /^src/ })).toHaveFocus();
    await userEvent.keyboard(previous);
    await expect(canvas.getByRole("treeitem", { name: /^src/ })).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("treeitem", { name: /secret.txt/ })).toHaveFocus();
    await userEvent.keyboard("{Home}{ArrowDown}{ArrowDown}{Enter}");
    await expect(canvas.getByText('selected: "readme"')).toBeVisible();

    // Type-ahead: a letter goes to the next item whose label starts with it, round to the top and past a disabled one.
    await userEvent.keyboard("d");
    await expect(canvas.getByRole("treeitem", { name: /^docs/ })).toHaveFocus();
    await pauseTypeAhead();
    await userEvent.keyboard("s");
    await expect(canvas.getByRole("treeitem", { name: /^src/ })).toHaveFocus();
    await pauseTypeAhead();
    // Letters typed in quick succession search together.
    await userEvent.keyboard("re");
    await expect(canvas.getByRole("treeitem", { name: /README.md/ })).toHaveFocus();
  },
};

/** Type-ahead forgets what was typed after half a second: the story waits that long between searches. */
const pauseTypeAhead = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 600);
  });

/** A disabled branch can be reached, but neither a click nor a key opens it. */
export const DisabledBranchInteractions: Story = {
  tags: ["!autodocs"],
  args: {
    items: [
      {
        id: "archive",
        label: "archive",
        icon: <Folder />,
        disabled: true,
        children: [{ id: "old", label: "old.md", icon: <File /> }],
      },
      { id: "notes", label: "notes.md", icon: <File /> },
    ],
  },
  play: async ({ canvas, userEvent }) => {
    const archive = canvas.getByRole("treeitem", { name: /^archive/ });
    await userEvent.click(archive);
    await expect(archive).toHaveAttribute("aria-expanded", "false");
    archive.focus();
    await userEvent.keyboard("{Enter}");
    await expect(archive).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard(" ");
    await expect(archive).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard(readingKeys().next);
    await expect(archive).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.getByText("selected: null")).toBeVisible();
  },
};

/** A click chooses an item, and on a branch it also opens or closes it; a disabled item cannot be chosen. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("treeitem", { name: /^docs/ }));
    await expect(canvas.getByRole("treeitem", { name: /^docs/ })).toHaveAttribute("aria-expanded", "true");
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith("docs");
    await userEvent.click(canvas.getByRole("treeitem", { name: /intro.md/ }));
    await expect(canvas.getByText('selected: "intro"')).toBeVisible();
    await userEvent.click(canvas.getByRole("treeitem", { name: /secret.txt/ }));
    await expect(canvas.getByText('selected: "intro"')).toBeVisible();
    await userEvent.click(canvas.getByRole("treeitem", { name: /^docs/ }));
    await expect(canvas.queryByRole("treeitem", { name: /intro.md/ })).not.toBeInTheDocument();
  },
};
