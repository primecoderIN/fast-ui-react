import { useState } from "react";
import { AlignCenter, AlignLeft, AlignRight, Home, LayoutDashboard, Settings, Users } from "lucide-react";
import {
  Accordion,
  AppShell,
  Breadcrumbs,
  Collapsible,
  Container,
  Grid,
  MenuItem,
  Menubar,
  MenubarMenu,
  NavigationMenu,
  Pagination,
  ResizablePanels,
  ScrollArea,
  Separator,
  SideNav,
  Stack,
  Stepper,
  Tabs,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  useAppToast,
} from "@/design-system";
import { DemoCard } from "../DemoCard";

export function LayoutNavigationSection() {
  const toast = useAppToast();
  const [tab, setTab] = useState("overview");
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(10);
  const [step, setStep] = useState(1);
  const [align, setAlign] = useState("start");
  const [sideNavCurrent, setSideNavCurrent] = useState("dashboard");
  const [miniNavOpen, setMiniNavOpen] = useState(false);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <DemoCard
        title="Stack, Grid, Container, Separator & ScrollArea"
        description="Layout spacing primitives, horizontal/vertical dividers, and styled scroll containers."
        components={["Stack", "Grid", "Container", "Separator", "ScrollArea"]}
        docsId="components-stack--docs"
      >
        <div className="flex flex-col gap-4">
          <Container size="narrow" className="rounded-md border border-line-subtle bg-faint p-3">
            <Stack direction="row" gap={3} align="center" wrap>
              <span className="rounded-sm bg-primary-light px-2.5 py-1 text-caption font-semibold text-primary-text">
                Stack 1
              </span>
              <Separator orientation="vertical" className="h-5" />
              <span className="rounded-sm bg-primary-light px-2.5 py-1 text-caption font-semibold text-primary-text">
                Stack 2
              </span>
              <Separator orientation="vertical" className="h-5" />
              <span className="rounded-sm bg-primary-light px-2.5 py-1 text-caption font-semibold text-primary-text">
                Stack 3
              </span>
            </Stack>
          </Container>

          <Separator />

          <Grid columns={3} gap={3}>
            {["Grid A", "Grid B", "Grid C"].map((label) => (
              <div
                key={label}
                className="rounded-md border border-line bg-subtle px-3 py-2 text-center text-caption font-semibold text-fg-body"
              >
                {label}
              </div>
            ))}
          </Grid>

          <ScrollArea aria-label="Scrollable log preview" className="h-24 rounded-md border border-line bg-surface p-3">
            <div className="flex flex-col gap-1.5 text-caption text-fg-secondary">
              {Array.from({ length: 8 }, (_, idx) => (
                <div key={idx}>Scrollable entry #{idx + 1} — styled thin scrollbars with logical margins.</div>
              ))}
            </div>
          </ScrollArea>
        </div>
      </DemoCard>

      <DemoCard
        title="Accordion, Collapsible & Tabs"
        description="Disclosure sections and keyboard-navigable tabs."
        components={["Accordion", "Collapsible", "Tabs"]}
        docsId="patterns-accordion--docs"
      >
        <div className="flex flex-col gap-4">
          <Tabs
            aria-label="Sample section tabs"
            value={tab}
            onValueChange={setTab}
            panelClassName="pt-3 text-body-sm text-fg-secondary"
            items={[
              { value: "overview", label: "Overview" },
              { value: "tokens", label: "Tokens" },
              { value: "a11y", label: "Accessibility" },
            ]}
          >
            {tab === "overview" ? "Switch tabs with click or Left/Right arrow keys." : null}
            {tab === "tokens" ? "Every colour, radius, and shadow maps to a --fast-* CSS variable." : null}
            {tab === "a11y" ? "Tested with axe in Light, Dark, and RTL." : null}
          </Tabs>

          <Accordion
            defaultValue={["a1"]}
            items={[
              {
                value: "a1",
                title: "Does it require Tailwind in my app?",
                content: "No — import styles.css for standalone CSS, or foundation.css if you already run Tailwind 4.",
              },
              {
                value: "a2",
                title: "Are optional peers tree-shaken?",
                content: "Yes — /forms, /charts, and /editor are separate entry points.",
              },
            ]}
          />

          <Collapsible trigger="Toggle advanced Collapsible details">
            <p className="m-0 pt-2 text-caption text-fg-secondary">
              Collapsible smoothly reveals supplementary content on click or keyboard activation.
            </p>
          </Collapsible>
        </div>
      </DemoCard>

      <DemoCard
        title="Breadcrumbs, Pagination & Stepper"
        description="Hierarchy breadcrumbs, page controls with page-size switcher, and interactive multi-step progress."
        components={["Breadcrumbs", "Pagination", "Stepper"]}
        docsId="patterns-stepper--docs"
      >
        <div className="flex flex-col gap-5">
          <Breadcrumbs
            aria-label="Workspace path"
            items={[{ label: "Home", href: "../" }, { label: "Playground", href: "./" }, { label: "Navigation" }]}
          />

          <Stepper
            aria-label="Onboarding steps"
            current={step}
            onStepClick={setStep}
            labels={{ completed: "Completed" }}
            steps={[
              { id: "install", label: "Install", description: "Add package" },
              { id: "theme", label: "Brand", description: "Set tokens" },
              { id: "ship", label: "Deploy", description: "Go live" },
            ]}
          />

          <Pagination
            page={page}
            pageSize={pageSize}
            totalItems={84}
            onPageChange={setPage}
            onPageSizeChange={(next) => {
              setPageSize(next);
              setPage(1);
            }}
            pageSizeOptions={[10, 25, 50]}
            labels={{
              navigation: "Table pagination",
              previous: "Previous page",
              next: "Next page",
              pageSize: "Rows per page",
              page: (n) => `Page ${String(n)}`,
              summary: ({ from, to, total }) => `${String(from)}–${String(to)} of ${String(total)}`,
            }}
          />
        </div>
      </DemoCard>

      <DemoCard
        title="Toolbar, Menubar & NavigationMenu"
        description="Roving-focus toolbars, desktop application menubars, and rich site navigation menus."
        components={["Toolbar", "ToolbarButton", "ToolbarSeparator", "Menubar", "MenubarMenu", "NavigationMenu"]}
        docsId="patterns-menubar--docs"
      >
        <div className="flex flex-col gap-4">
          <Toolbar aria-label="Text alignment">
            <ToolbarButton
              aria-label="Align start"
              icon={<AlignLeft />}
              pressed={align === "start"}
              onClick={() => setAlign("start")}
            />
            <ToolbarButton
              aria-label="Align center"
              icon={<AlignCenter />}
              pressed={align === "center"}
              onClick={() => setAlign("center")}
            />
            <ToolbarButton
              aria-label="Align end"
              icon={<AlignRight />}
              pressed={align === "end"}
              onClick={() => setAlign("end")}
            />
            <ToolbarSeparator />
            <ToolbarButton onClick={() => toast.info(`Alignment: ${align}`)}>Apply</ToolbarButton>
          </Toolbar>

          <Menubar aria-label="Application menu">
            <MenubarMenu label="File">
              <MenuItem onClick={() => toast.info("New file")}>New</MenuItem>
              <MenuItem onClick={() => toast.info("Saved")}>Save</MenuItem>
            </MenubarMenu>
            <MenubarMenu label="Edit">
              <MenuItem onClick={() => toast.info("Undo")}>Undo</MenuItem>
              <MenuItem onClick={() => toast.info("Redo")}>Redo</MenuItem>
            </MenubarMenu>
          </Menubar>

          <NavigationMenu
            aria-label="Sample site nav"
            items={[
              {
                label: "Entries",
                links: [
                  { label: "Main entry", description: "127 core components", href: "../storybook/" },
                  {
                    label: "Forms (/forms)",
                    description: "28 react-hook-form fields",
                    href: "../storybook/?path=/docs/guides-forms--docs",
                  },
                ],
              },
              { label: "Storybook", href: "../storybook/" },
            ]}
          />
        </div>
      </DemoCard>

      <DemoCard
        title="SideNav, AppShell & ResizablePanels"
        description="Collapsible sidebar navigation, full application shell framing, and keyboard/pointer-resizable split panes."
        components={["SideNav", "AppShell", "ResizablePanels"]}
        docsId="patterns-resizablepanels--docs"
        span={2}
      >
        <div className="flex flex-col gap-5">
          <div className="h-52 overflow-hidden rounded-lg border border-line">
            <ResizablePanels
              aria-label="Split workspace"
              labels={{ resize: (idx) => `Resize divider ${String(idx + 1)}` }}
              panels={[
                {
                  id: "left",
                  defaultSize: 38,
                  minSize: 20,
                  content: (
                    <div className="h-full bg-surface p-3">
                      <SideNav
                        aria-label="Mini sidebar"
                        current={sideNavCurrent}
                        sections={[
                          {
                            id: "main",
                            label: "Workspace",
                            items: [
                              {
                                id: "dashboard",
                                label: "Dashboard",
                                icon: <LayoutDashboard />,
                                onSelect: () => setSideNavCurrent("dashboard"),
                              },
                              {
                                id: "members",
                                label: "Members",
                                icon: <Users />,
                                onSelect: () => setSideNavCurrent("members"),
                              },
                              {
                                id: "settings",
                                label: "Settings",
                                icon: <Settings />,
                                onSelect: () => setSideNavCurrent("settings"),
                              },
                            ],
                          },
                        ]}
                      />
                    </div>
                  ),
                },
                {
                  id: "right",
                  defaultSize: 62,
                  minSize: 25,
                  content: (
                    <div className="flex h-full flex-col justify-center bg-faint p-5">
                      <p className="m-0 text-body-sm font-semibold text-fg">Active section: {sideNavCurrent}</p>
                      <p className="m-0 mt-1 text-caption text-fg-secondary">
                        Drag the divider handle or focus it and use Arrow keys to resize both panels.
                      </p>
                    </div>
                  ),
                },
              ]}
            />
          </div>

          <div className="overflow-hidden rounded-lg border border-line">
            <AppShell
              className="min-h-60"
              navOpen={miniNavOpen}
              onNavOpenChange={setMiniNavOpen}
              labels={{
                navigation: "Demo app navigation",
                openNavigation: "Open menu",
                closeNavigation: "Close menu",
              }}
              header={
                <div className="flex w-full items-center justify-between text-body-sm font-semibold text-fg">
                  <span>AppShell Preview</span>
                  <span className="text-caption font-normal text-fg-secondary">Responsive header + sidebar</span>
                </div>
              }
              nav={
                <SideNav
                  aria-label="AppShell nav"
                  current="home"
                  sections={[
                    {
                      id: "shell",
                      items: [
                        { id: "home", label: "Overview", icon: <Home />, onSelect: () => setMiniNavOpen(false) },
                        { id: "team", label: "Team", icon: <Users />, onSelect: () => setMiniNavOpen(false) },
                      ],
                    },
                  ]}
                />
              }
            >
              <div className="p-4 text-body-sm text-fg-secondary">
                <strong className="text-fg">AppShell</strong> combines a sticky header, desktop sidebar, and automatic
                mobile drawer.
              </div>
            </AppShell>
          </div>
        </div>
      </DemoCard>
    </div>
  );
}
