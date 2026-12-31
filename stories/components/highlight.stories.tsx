import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Highlight } from "@/design-system";

const meta = {
  title: "Components/Highlight",
  component: Highlight,
  args: {
    text: "Accessible React 19 UI components built on Base UI and Tailwind CSS 4.",
    query: "React 19",
  },
} satisfies Meta<typeof Highlight>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Highlights every case-insensitive match with `<mark>` elements. */
export const Playground: Story = {};

/** Multiple matches across a single string, with case-sensitive matching. */
export const CaseSensitive: Story = {
  args: {
    text: "Fast UI ships fast builds and Fast Design tokens.",
    query: "Fast",
    caseSensitive: true,
  },
};

/** Empty query renders the original text without any `<mark>` elements. */
export const EmptyQuery: Story = {
  args: {
    query: "",
  },
};

/** Focusable wrapper showing keyboard visibility alongside highlighted search hits. */
export const Keyboard: Story = {
  render: (args) => (
    <a
      href="#result"
      className="inline-block rounded-sm text-body-sm text-fg no-underline focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
    >
      <Highlight {...args} />
    </a>
  ),
  play: async ({ canvasElement }) => {
    const link = canvasElement.querySelector<HTMLElement>("a");
    if (!link) throw new Error("Keyboard story: missing link");
    link.focus({ preventScroll: true });
    await expect(link).toHaveFocus();
  },
  parameters: { docs: { story: { autoplay: true } } },
};

/** Verifies regex special characters are escaped safely and matches render as `<mark>`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: {
    text: "Total cost: $1,250.00 (USD) vs $1,250.00",
    query: "$1,250.00",
  },
  play: async ({ canvasElement }) => {
    const marks = canvasElement.querySelectorAll("mark");
    await expect(marks).toHaveLength(2);
    await expect(marks[0]).toHaveTextContent("$1,250.00");
  },
};
