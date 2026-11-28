import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Link } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Components/Link",
  component: Link,
  args: { href: "#orders", children: "View all orders" },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "View all orders" })).toHaveAttribute("href", "#orders");
  },
};

/** In running text, a link is underlined always, and takes the text's own colour with `tone="inherit"`. */
export const InText: Story = {
  render: () => (
    <p className="max-w-90 text-body-sm text-fg-body">
      Your invoice is ready.{" "}
      <Link href="#invoice" underline="always">
        Download it
      </Link>{" "}
      or{" "}
      <Link href="#help" tone="inherit" underline="always">
        ask for help
      </Link>
      .
    </p>
  ),
};

/**
 * `render` hands the link's look and props to another element: the app's router link. The element keeps its own
 * `href` (here a plain `<a>` stands in for a router's `<Link to>`).
 */
export const WithRouterLink: Story = {
  // oxlint-disable-next-line jsx-a11y/anchor-has-content -- Base UI render prop injects link children at runtime
  args: { render: <a href="#router" data-router="true" /> },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "View all orders" });
    await expect(link).toHaveAttribute("data-router", "true");
    await expect(link).toHaveAttribute("href", "#router");
    await expect(link.className).toContain("font-medium");
  },
};

/** Tab moves to the link, which shows a focus ring and is underlined. */
export const Keyboard: Story = { ...keyboardFocus("a") };
