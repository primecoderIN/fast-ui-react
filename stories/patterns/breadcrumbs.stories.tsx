import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Breadcrumbs } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Patterns/Breadcrumbs",
  component: Breadcrumbs,
  args: {
    "aria-label": "Breadcrumb",
    items: [{ label: "Home", href: "#home" }, { label: "Orders", href: "#orders" }, { label: "Order 1042" }],
  },
} satisfies Meta<typeof Breadcrumbs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Each ancestor is a link; the last item is the current page, plain text with `aria-current="page"`. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Breadcrumb" })).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await expect(canvas.getAllByRole("link")).toHaveLength(2);
    await expect(canvas.getByText("Order 1042")).toHaveAttribute("aria-current", "page");
  },
};

/** A long path wraps onto a second line instead of overflowing. */
export const Long: Story = {
  args: {
    items: [
      { label: "Home", href: "#home" },
      { label: "Projects", href: "#projects" },
      { label: "Website redesign", href: "#redesign" },
      { label: "Design system", href: "#ds" },
      { label: "Components", href: "#components" },
      { label: "Navigation", href: "#navigation" },
      { label: "Breadcrumbs" },
    ],
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
};

/** An ancestor with `render` is the app's router link. */
export const WithRouterLinks: Story = {
  args: {
    items: [
      // oxlint-disable-next-line jsx-a11y/anchor-has-content -- Base UI render prop injects link children at runtime
      { label: "Home", render: <a href="#home" data-router="true" /> },
      { label: "Orders" },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Home" })).toHaveAttribute("data-router", "true");
  },
};

/** Tab goes through the ancestors; the current page is not a link. */
export const Keyboard: Story = { ...keyboardFocus("a") };
