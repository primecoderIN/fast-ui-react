import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor } from "storybook/test";
import { NavigationMenu } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Patterns/NavigationMenu",
  component: NavigationMenu,
  args: {
    "aria-label": "Main",
    items: [
      {
        label: "Products",
        links: [
          { label: "Analytics", href: "#analytics", description: "Understand how people use your product" },
          { label: "Automation", href: "#automation", description: "Run routine work by itself" },
          { label: "Security", href: "#security", description: "Keep accounts and data safe", current: true },
        ],
      },
      { label: "Pricing", href: "#pricing" },
      { label: "Docs", href: "#docs", current: true },
    ],
  },
  decorators: [
    (Story) => (
      <div className="min-h-60">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NavigationMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Main" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Docs" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("button", { name: "Products" })).toBeVisible();
  },
};

/** Tab moves through the items; Enter or Space on a button opens its panel, and the arrow keys then move inside it. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** A button opens a panel of links with descriptions; the page's own link is `aria-current`; Escape closes it. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Products" }));
    const analytics = await screen.findByRole("link", { name: /Analytics/ });
    await waitFor(() => expect(analytics).toBeVisible());
    await expect(analytics).toHaveAttribute("href", "#analytics");
    await expect(screen.getByRole("link", { name: /Security/ })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("button", { name: "Products" })).toHaveAttribute("aria-expanded", "true");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("link", { name: /Analytics/ })).not.toBeInTheDocument());
  },
};
