import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Sparkles, Tag } from "lucide-react";
import { Chip, ChipGroup, type ChipGroupItem } from "@/design-system";
import { keyboardFocus, readingKeys } from "../keyboard";

const STATUSES: readonly ChipGroupItem[] = [
  { value: "open", label: "Open" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "archived", label: "Archived", disabled: true },
];

const meta = {
  title: "Components/Chip",
  component: ChipGroup,
  args: {
    items: STATUSES,
    value: ["open"],
    onValueChange: () => {},
    multiple: true,
    "aria-label": "Filter by status",
  },
  render: function Render(args) {
    const [value, setValue] = useState<string[]>([...args.value]);
    return <ChipGroup {...args} value={value} onValueChange={setValue} />;
  },
} satisfies Meta<typeof ChipGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Multi-select filter pills built on Base UI ToggleGroup. */
export const Playground: Story = {};

/** Single-choice mode: selecting one chip releases the previous one. */
export const SingleChoice: Story = {
  args: { multiple: false, value: ["open"] },
};

/** Small chips and custom icons. */
export const SmallAndIcons: Story = {
  render: function Render() {
    const [active, setActive] = useState(true);
    const [tags, setTags] = useState<string[]>(["featured"]);
    return (
      <div className="flex flex-col items-start gap-4">
        <Chip checked={active} onCheckedChange={setActive} size="small" icon={<Sparkles />}>
          Featured only
        </Chip>
        <ChipGroup
          size="small"
          multiple
          aria-label="Tags"
          value={tags}
          onValueChange={setTags}
          items={[
            { value: "featured", label: "Featured", icon: <Sparkles /> },
            { value: "sale", label: "On sale", icon: <Tag /> },
            { value: "new", label: "New" },
          ]}
        />
      </div>
    );
  },
};

/** Arrow keys move between chips; Space or Enter toggles the focused pill. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Verifies standalone `Chip` toggling and `ChipGroup` single/multiple selection and arrow navigation. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render() {
    const [solo, setSolo] = useState(false);
    const [selected, setSelected] = useState<string[]>(["open"]);
    return (
      <div className="flex flex-col items-start gap-4">
        <Chip checked={solo} onCheckedChange={setSolo}>
          Active only
        </Chip>
        <ChipGroup
          items={STATUSES}
          value={selected}
          onValueChange={setSelected}
          multiple
          aria-label="Invoice statuses"
        />
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const soloBtn = canvas.getByRole("button", { name: "Active only" });
    await expect(soloBtn).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(soloBtn);
    await expect(soloBtn).toHaveAttribute("aria-pressed", "true");

    const group = canvas.getByRole("group", { name: "Invoice statuses" });
    const openBtn = within(group).getByRole("button", { name: "Open" });
    const pendingBtn = within(group).getByRole("button", { name: "Pending" });
    await expect(openBtn).toHaveAttribute("aria-pressed", "true");

    openBtn.focus();
    await userEvent.keyboard(readingKeys().next);
    await expect(pendingBtn).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(pendingBtn).toHaveAttribute("aria-pressed", "true");
    await expect(openBtn).toHaveAttribute("aria-pressed", "true");
  },
};
