import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Avatar, type AvatarSize } from "@/design-system";

const meta = {
  title: "Components/Avatar",
  component: Avatar,
  args: { name: "Jane Ann Doe", size: 32, tone: "solid" },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The initials are the first letters of the first and last words of the name: "Jane Ann Doe" is JD. */
export const Playground: Story = {};

const SIZES: readonly AvatarSize[] = [24, 30, 32, 38, 40];

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-end gap-3">
      {SIZES.map((size) => (
        <Avatar key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

/** Solid is the teal disc with dark initials; soft is the list avatar, light teal with teal initials. */
export const Tones: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Avatar {...args} tone="solid" />
      <Avatar {...args} tone="soft" />
    </div>
  ),
};

/** Without a name the avatar shows a generic person. */
export const NoName: Story = {
  args: { name: "" },
};

/** Each name beside the initials it gets, for the Initials check below. */
const NAMES = [
  ["Jane Ann Doe", "JD"],
  ["  jane   doe  ", "JD"],
  ["Prince", "P"],
  ["élodie martin", "ÉM"],
] as const;

/**
 * The initials are the first letters of the first and last words, upper-cased, with spaces around and
 * between the words ignored. The avatar is decorative, so it is hidden from assistive technology: the name
 * belongs next to it as text.
 */
export const Initials: Story = {
  tags: ["!autodocs"],
  render: (args) => (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {NAMES.map(([name]) => (
        <li key={name} className="flex items-center gap-3 text-body-sm text-fg">
          <Avatar {...args} name={name} />
          {name.trim()}
        </li>
      ))}
      <li className="flex items-center gap-3 text-body-sm text-fg">
        <Avatar {...args} name="" />
        No name
      </li>
    </ul>
  ),
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole("listitem");
    for (const [index, [, initials]] of NAMES.entries()) {
      const avatar = items[index]?.querySelector("[aria-hidden='true']");
      await expect(avatar).toHaveTextContent(new RegExp(`^${initials}$`));
    }
    const generic = items[NAMES.length]?.querySelector("[aria-hidden='true']");
    await expect(generic?.querySelector("svg")).not.toBeNull();
  },
};
