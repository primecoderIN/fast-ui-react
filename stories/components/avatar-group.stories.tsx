import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { AvatarGroup, type AvatarGroupItem, type AvatarSize } from "@/design-system";

const TEAM: readonly AvatarGroupItem[] = [
  { id: "1", name: "Ada Lovelace" },
  { id: "2", name: "Grace Hopper" },
  { id: "3", name: "Linus Torvalds" },
  { id: "4", name: "Margaret Hamilton" },
  { id: "5", name: "Alan Turing" },
  { id: "6", name: "Katherine Johnson" },
];

const meta = {
  title: "Components/AvatarGroup",
  component: AvatarGroup,
  args: {
    items: TEAM,
    max: 4,
    size: 32,
    tone: "solid",
    "aria-label": "6 team members",
    overflowLabel: (count) => `${String(count)} more members`,
  },
} satisfies Meta<typeof AvatarGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Overlapping avatars with a `+N` counter when the list exceeds `max`. */
export const Playground: Story = {};

const SIZES: readonly AvatarSize[] = [24, 30, 32, 38, 40];

/** Every `Avatar` diameter is supported and scales the overlap and counter to match. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {SIZES.map((size) => (
        <AvatarGroup key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

/** Soft tone for quieter lists; individual items can also override the group tone. */
export const SoftTone: Story = {
  args: { tone: "soft" },
};

/** When `items.length <= max`, no overflow counter is rendered. */
export const NoOverflow: Story = {
  args: { items: TEAM.slice(0, 3), max: 4, "aria-label": "3 team members" },
};

/** Verifies visible slice count, `+N` overflow badge and accessible group/overflow labels. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: (args) => (
    <div className="flex flex-col gap-4">
      <AvatarGroup {...args} />
      <AvatarGroup items={TEAM.slice(0, 2)} max={4} aria-label="2 reviewers" />
    </div>
  ),
  play: async ({ canvas }) => {
    const full = canvas.getByRole("group", { name: "6 team members" });
    await expect(full).toHaveTextContent("+2");
    await expect(full).toHaveTextContent("2 more members");

    const small = canvas.getByRole("group", { name: "2 reviewers" });
    await expect(small).not.toHaveTextContent("+");
  },
};
