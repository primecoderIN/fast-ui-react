import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor } from "storybook/test";
import { BarChart3, Home, Package, Settings, Users } from "lucide-react";
import { Button, SideNav, type SideNavSection } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const SECTIONS: readonly SideNavSection[] = [
  {
    id: "main",
    items: [
      { id: "home", label: "Home", icon: <Home />, href: "#home" },
      { id: "orders", label: "Orders", icon: <Package />, href: "#orders", badge: "12" },
      { id: "customers", label: "Customers", icon: <Users />, href: "#customers" },
      {
        id: "reports",
        label: "Reports",
        icon: <BarChart3 />,
        children: [
          { id: "monthly", label: "Monthly", href: "#monthly" },
          { id: "yearly", label: "Yearly", href: "#yearly" },
        ],
      },
    ],
  },
  {
    id: "account",
    label: "Account",
    items: [{ id: "settings", label: "Settings", icon: <Settings />, href: "#settings" }],
  },
];

/** A link that goes nowhere: a click in a story must not change the page's address, as a router's link would not reload it. */
const stay = (href: string | undefined) =>
  href ? (
    // oxlint-disable-next-line jsx-a11y/anchor-has-content -- Base UI render prop injects link children at runtime
    <a
      href={href}
      onClick={(event) => {
        event.preventDefault();
      }}
    />
  ) : undefined;

// Controlled: the story keeps the current page, as an app's router would.
const meta = {
  title: "Patterns/SideNav",
  component: SideNav,
  args: { "aria-label": "Main", sections: SECTIONS, current: "orders", onNavigate: fn(), onExpandRequest: fn() },
  render: function Render({ current: initial, ...args }) {
    const [current, setCurrent] = useState(initial);
    return (
      <div
        className="h-120 w-(--fast-size-sidenav) border-e border-line bg-surface data-[collapsed]:w-(--fast-size-sidenav-collapsed)"
        {...(args.collapsed ? { "data-collapsed": "" } : {})}
      >
        <SideNav
          {...args}
          current={current}
          sections={args.sections.map((section) => ({
            ...section,
            items: section.items.map((item) => ({
              ...item,
              ...(item.href
                ? {
                    href: undefined,
                    render: stay(item.href),
                    onSelect: () => {
                      setCurrent(item.id);
                    },
                  }
                : {}),
              children: item.children?.map((child) => ({
                ...child,
                href: undefined,
                render: stay(child.href),
                onSelect: () => {
                  setCurrent(child.id);
                },
              })),
            })),
          }))}
        />
      </div>
    );
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof SideNav>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The page the person is on is highlighted and `aria-current="page"`. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Main" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: /Orders/ })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
  },
};

/** A group opens by itself when the current page is inside it. */
export const GroupOpen: Story = {
  args: { current: "monthly" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Reports" })).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("link", { name: "Monthly" })).toHaveAttribute("aria-current", "page");
  },
};

/** Only the icons: each item is named by a tooltip (and by its label, for a screen reader). */
export const Collapsed: Story = {
  args: { collapsed: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Orders" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.queryByText("12")).not.toBeInTheDocument();
  },
};

/** In the collapsed bar, a group that holds the current page is `aria-current="true"`: its list is not shown. */
export const CollapsedGroupCurrent: Story = {
  args: { collapsed: true, current: "monthly" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Reports" })).toHaveAttribute("aria-current", "true");
    await expect(canvas.getByRole("link", { name: "Orders" })).not.toHaveAttribute("aria-current");
  },
};

/** Tab moves through the items (a group's list is one button); Enter follows a link or opens a group. */
export const Keyboard: Story = { ...keyboardFocus("a") };

/** Choosing a link makes it the current page; a group's button opens and closes its list. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("link", { name: "Customers" }));
    await expect(canvas.getByRole("link", { name: "Customers" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("link", { name: /Orders/ })).not.toHaveAttribute("aria-current");
    await expect(args.onNavigate).toHaveBeenCalled();

    const reports = canvas.getByRole("button", { name: "Reports" });
    await expect(reports).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(reports);
    await expect(reports).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(await canvas.findByRole("link", { name: "Yearly" }));
    await expect(canvas.getByRole("link", { name: "Yearly" })).toHaveAttribute("aria-current", "page");
  },
};

/**
 * When `current` moves into a closed group (the app's route changed, not a click in the bar), the group opens so
 * the current link shows. The person can still close it, and the next move into it opens it again.
 */
export const RouteChangeInteractions: Story = {
  tags: ["!autodocs"],
  render: function Render({ current: initial, ...args }) {
    const [current, setCurrent] = useState(initial);
    return (
      <div className="flex gap-6">
        <div className="h-120 w-(--fast-size-sidenav) border-e border-line bg-surface">
          <SideNav {...args} current={current} />
        </div>
        <div className="flex flex-col items-start gap-2">
          <Button
            onClick={() => {
              setCurrent("monthly");
            }}
          >
            Open the monthly report
          </Button>
          <Button
            onClick={() => {
              setCurrent("yearly");
            }}
          >
            Open the yearly report
          </Button>
        </div>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const reports = canvas.getByRole("button", { name: "Reports" });
    await expect(reports).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(canvas.getByRole("button", { name: "Open the monthly report" }));
    await expect(reports).toHaveAttribute("aria-expanded", "true");
    await expect(await canvas.findByRole("link", { name: "Monthly" })).toHaveAttribute("aria-current", "page");

    await userEvent.click(reports);
    await expect(reports).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(canvas.getByRole("button", { name: "Open the yearly report" }));
    await expect(reports).toHaveAttribute("aria-expanded", "true");
    await expect(await canvas.findByRole("link", { name: "Yearly" })).toHaveAttribute("aria-current", "page");
  },
};

/** In the collapsed bar a keyboard focus shows the item's name in a tooltip, and a group asks the bar to expand. */
export const CollapsedInteractions: Story = {
  ...Collapsed,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Home" })).toHaveFocus();
    // The tooltip repeats the item's name: the link's own (screen reader only) text and the tooltip's make two.
    await waitFor(() => expect(screen.getAllByText("Home")).toHaveLength(2), { timeout: 3000 });
    await userEvent.click(canvas.getByRole("button", { name: "Reports" }));
    await expect(args.onExpandRequest).toHaveBeenCalled();
  },
};
