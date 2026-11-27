import type { Meta, StoryObj } from "@storybook/react-vite";
import { FAST_ICONS, type FastIconName } from "@/design-system";

/** All icons in the shared registry. */
const SHOWN = Object.keys(FAST_ICONS) as FastIconName[];

const meta = {
  title: "Foundations/Icons",
  parameters: {
    docs: {
      description: {
        component: [
          "Icons are [lucide](https://lucide.dev/icons) line icons, drawn at a 1.5px stroke. They size by",
          "`font-size`, so an icon inside a 20px tile is 20px without a size prop. A decorative icon takes",
          '`aria-hidden="true"`; a button with only an icon needs an `aria-label`.',
          "\n\n`FAST_ICONS` names one icon for each thing an interface shows, so the same thing has the same icon",
          "on every screen: take an icon from it (`const SearchIcon = FAST_ICONS.search`) before picking one",
          "from lucide directly. lucide's icons do not mirror in right to left: where `arrow` means onward,",
          "flip it with `rtl:-scale-x-100`.",
        ].join(" "),
      },
      canvas: { sourceState: "none" },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Registry: Story = {
  render: () => (
    <ul className="grid grid-cols-3 gap-3 rounded-lg border border-line bg-surface p-5 text-fg sm:grid-cols-6">
      {SHOWN.map((name) => {
        const Icon = FAST_ICONS[name];
        return (
          <li key={name} className="flex flex-col items-center gap-2 rounded-md p-3 hover:bg-subtle">
            <Icon aria-hidden="true" className="size-6 text-fg-body" />
            <code className="text-caption text-fg-secondary">{name}</code>
          </li>
        );
      })}
    </ul>
  ),
};
