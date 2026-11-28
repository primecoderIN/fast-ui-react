import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor, within } from "storybook/test";
import { Home, Package, PanelLeft, Settings } from "lucide-react";
import { AppShell, Button, Container, SideNav, Stack, Typography } from "@/design-system";
import { findOpenPopup } from "../popup";

const labels = {
  navigation: "Main navigation",
  openNavigation: "Open menu",
  closeNavigation: "Close menu",
  skipToContent: "Skip to content",
};

// The app keeps the drawer's state and the bar's width; the story does the same.
const meta = {
  title: "Patterns/AppShell",
  component: AppShell,
  parameters: { layout: "fullscreen" },
  args: { header: null, nav: null, children: null, labels, navOpen: false, onNavOpenChange: () => undefined },
  render: function Render(args) {
    const [navOpen, setNavOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(args.navCollapsed ?? false);
    const nav = (
      <SideNav
        aria-label="Main"
        current="orders"
        collapsed={collapsed}
        onNavigate={() => {
          setNavOpen(false);
        }}
        onExpandRequest={() => {
          setCollapsed(false);
        }}
        sections={[
          {
            id: "main",
            items: [
              { id: "home", label: "Home", icon: <Home />, href: "#home" },
              { id: "orders", label: "Orders", icon: <Package />, href: "#orders" },
              { id: "settings", label: "Settings", icon: <Settings />, href: "#settings" },
            ],
          },
        ]}
      />
    );
    return (
      <AppShell
        {...args}
        navOpen={navOpen}
        onNavOpenChange={setNavOpen}
        navCollapsed={collapsed}
        nav={nav}
        header={
          <>
            <Button
              variant="subtle"
              size="small"
              icon={<PanelLeft />}
              aria-label="Collapse navigation"
              aria-pressed={collapsed}
              className="hidden md:inline-flex"
              onClick={() => {
                setCollapsed(!collapsed);
              }}
            />
            <span className="text-body font-semibold">Acme</span>
          </>
        }
      >
        <Container>
          <Stack gap={4} className="py-6">
            <Typography as="h1" variant="h2">
              Orders
            </Typography>
            <p className="m-0 text-body-sm text-fg-body">
              The page scrolls under the header; the navigation stays beside it.
            </p>
          </Stack>
        </Container>
      </AppShell>
    );
  },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** From the `md` breakpoint the navigation is a column beside the page; the header's menu button is hidden. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("banner")).toBeVisible();
    await expect(canvas.getByRole("main")).toBeVisible();
    await expect(canvas.getByRole("navigation", { name: "Main" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Orders" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
    // The header's menu button is for the narrow layout, so it is not shown here. (A hidden element has no
    // accessible name, so it is found by its label.)
    await expect(canvas.getByLabelText("Open menu")).not.toBeVisible();
  },
};

/** The skip link is the first stop: it is hidden until it has the focus, and jumps to the page. */
export const SkipLink: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const skip = canvas.getByRole("link", { name: "Skip to content" });
    await expect(skip).toHaveFocus();
    await expect(skip).toBeVisible();
    await expect(skip).toHaveAttribute("href", `#${canvas.getByRole("main").id}`);
  },
};

/**
 * On a narrow screen (a 320px phone here) the navigation is a drawer. The header's menu button opens it, and the
 * drawer's own close button (`labels.closeNavigation`) closes it, for a touch screen reader that has no Escape key;
 * the focus goes back to the menu button. Escape closes it too.
 */
export const NarrowDrawer: Story = {
  tags: ["!autodocs"],
  globals: { viewport: { value: "mobile1", isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    const menu = canvas.getByRole("button", { name: "Open menu" });
    await expect(menu).toBeVisible();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(menu);
    const drawer = await findOpenPopup("dialog", { name: "Main navigation" });
    await expect(within(drawer).getByRole("navigation", { name: "Main" })).toBeVisible();
    await userEvent.click(within(drawer).getByRole("button", { name: "Close menu" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(menu).toHaveFocus());

    menu.focus();
    await userEvent.keyboard("{Enter}");
    await findOpenPopup("dialog", { name: "Main navigation" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

/** The column is `--fast-size-sidenav` wide, and `--fast-size-sidenav-collapsed` when collapsed to icons. */
export const Collapsing: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const aside = canvas.getByRole("navigation", { name: "Main" }).closest("aside");
    await expect(aside?.getBoundingClientRect().width).toBe(256);
    await userEvent.click(canvas.getByRole("button", { name: "Collapse navigation" }));
    await waitFor(() => expect(aside?.getBoundingClientRect().width).toBe(64));
    await userEvent.click(canvas.getByRole("button", { name: "Collapse navigation" }));
    await waitFor(() => expect(aside?.getBoundingClientRect().width).toBe(256));
  },
};
