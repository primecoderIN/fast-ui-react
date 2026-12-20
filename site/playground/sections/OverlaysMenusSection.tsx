import { useState } from "react";
import {
  Command,
  Compass,
  Copy,
  Download,
  HelpCircle,
  MoreHorizontal,
  PanelRight,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  Button,
  CommandPalette,
  ContextMenu,
  Dialog,
  Drawer,
  HoverPopover,
  Kbd,
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  MenuItem,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSubmenu,
  Popconfirm,
  Popover,
  Tooltip,
  Tour,
  useAppToast,
} from "@/design-system";
import { DemoCard } from "../DemoCard";

export function OverlaysMenusSection() {
  const toast = useAppToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [showGrid, setShowGrid] = useState(true);
  const [density, setDensity] = useState<"compact" | "comfortable">("comfortable");

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <DemoCard
        title="Dialog & Drawer"
        description="Focus-trapped modal dialog and slide-over side drawer rendered in themed portals."
        components={["Dialog", "Drawer"]}
        docsId="patterns-dialog--docs"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => setDialogOpen(true)}>
            Open Dialog
          </Button>
          <Button variant="secondary" icon={<PanelRight />} onClick={() => setDrawerOpen(true)}>
            Open Drawer
          </Button>
        </div>

        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          size="narrow"
          eyebrow="MODAL OVERLAY"
          title="Confirm workspace rollout"
          description="Applies updated tokens to all active tenants."
          closeLabel="Close dialog"
          icon={<Sparkles />}
          actions={
            <>
              <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setDialogOpen(false);
                  toast.success("Rollout confirmed", { tone: "brand" });
                }}
              >
                Confirm
              </Button>
            </>
          }
        >
          <p className="m-0 text-body-sm text-fg-body">
            Press <Kbd>Esc</Kbd> or click outside to dismiss and restore focus to the trigger button.
          </p>
        </Dialog>

        <Drawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          title="Tenant Inspector"
          side="end"
          icon={<PanelRight />}
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setDrawerOpen(false);
                  toast.info("Inspector settings saved", { tone: "brand" });
                }}
              >
                Save
              </Button>
            </div>
          }
        >
          <p className="m-0 text-body-sm text-fg-secondary">
            Drawers mirror automatically in right-to-left layouts (`side=&quot;end&quot;` slides from the logical end
            edge).
          </p>
        </Drawer>
      </DemoCard>

      <DemoCard
        title="Popover, HoverPopover, Popconfirm & Tooltip"
        description="Interactive popovers, hover cards, inline async confirmation bubbles, and accessible tooltips."
        components={["Popover", "HoverPopover", "Popconfirm", "Tooltip"]}
        docsId="patterns-popconfirm--docs"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Popover aria-label="Quick filters" align="start" trigger={<Button variant="secondary">Open Popover</Button>}>
            <div className="w-52 p-2 text-body-sm text-fg-body">
              <p className="m-0 font-semibold text-fg">Popover Panel</p>
              <p className="m-0 mt-1 text-caption text-fg-secondary">
                Holds interactive controls with focus management and Escape dismissal.
              </p>
            </div>
          </Popover>

          <HoverPopover
            aria-label="Metric explanation"
            trigger={
              <Button variant="subtle" icon={<HelpCircle />}>
                Hover info
              </Button>
            }
          >
            <div className="w-56 p-2 text-caption text-fg-secondary">
              <strong className="text-fg">HoverPopover</strong> opens on hover or focus for supplementary explanations.
            </div>
          </HoverPopover>

          <Popconfirm
            tone="danger"
            trigger={
              <Button variant="destructive" icon={<Trash2 />}>
                Delete item
              </Button>
            }
            title="Delete this record?"
            description="Async onConfirm keeps the confirm button busy until settled."
            confirmLabel="Delete"
            cancelLabel="Cancel"
            onConfirm={async () => {
              await new Promise((resolve) => {
                setTimeout(resolve, 400);
              });
              toast.error("Record deleted");
            }}
          />

          <Tooltip content="Tooltip appears on hover and keyboard focus">
            <Button variant="outline">Hover for Tooltip</Button>
          </Tooltip>
        </div>
      </DemoCard>

      <DemoCard
        title="Menu (Items, Checkbox, Radio, Group, Submenu, Link) & ContextMenu"
        description="Full dropdown menu composition and right-click context menu surface."
        components={[
          "Menu",
          "MenuItem",
          "MenuCheckboxItem",
          "MenuRadioGroup",
          "MenuRadioItem",
          "MenuGroup",
          "MenuSeparator",
          "MenuSubmenu",
          "MenuLinkItem",
          "ContextMenu",
        ]}
        docsId="components-menu--docs"
      >
        <div className="flex flex-wrap items-center gap-4">
          <Menu
            align="start"
            trigger={
              <Button variant="secondary" icon={<MoreHorizontal />}>
                Full Menu
              </Button>
            }
          >
            <MenuGroup label="Actions">
              <MenuItem icon={<Copy />} onClick={() => toast.info("Copied link")}>
                Copy link
              </MenuItem>
              <MenuLinkItem icon={<Download />} href="../storybook/">
                Open Storybook
              </MenuLinkItem>
              <MenuSubmenu label="Export as">
                <MenuItem onClick={() => toast.info("Exported CSV")}>CSV</MenuItem>
                <MenuItem onClick={() => toast.info("Exported JSON")}>JSON</MenuItem>
              </MenuSubmenu>
            </MenuGroup>
            <MenuSeparator />
            <MenuCheckboxItem checked={showGrid} onCheckedChange={setShowGrid}>
              Show background grid
            </MenuCheckboxItem>
            <MenuSeparator />
            <MenuRadioGroup aria-label="Density" value={density} onValueChange={(next) => setDensity(next)}>
              <MenuRadioItem value="compact">Compact</MenuRadioItem>
              <MenuRadioItem value="comfortable">Comfortable</MenuRadioItem>
            </MenuRadioGroup>
            <MenuSeparator />
            <MenuItem tone="danger" icon={<Trash2 />} onClick={() => toast.error("Archived")}>
              Archive
            </MenuItem>
          </Menu>

          <ContextMenu
            aria-label="Canvas actions"
            menu={
              <>
                <MenuItem icon={<Copy />} onClick={() => toast.info("Copied from context menu")}>
                  Copy component name
                </MenuItem>
                <MenuItem icon={<Sparkles />} onClick={() => toast.success("Bookmarked", { tone: "brand" })}>
                  Bookmark
                </MenuItem>
              </>
            }
          >
            <div className="flex h-16 cursor-context-menu items-center justify-center rounded-md border border-dashed border-line-strong bg-faint px-5 text-caption text-fg-secondary">
              Right-click here to open ContextMenu
            </div>
          </ContextMenu>
        </div>
      </DemoCard>

      <DemoCard
        title="CommandPalette & Guided Tour"
        description="Search-and-run command dialog and multi-step spotlight tour pointing at real page elements."
        components={["CommandPalette", "Tour"]}
        docsId="patterns-commandpalette--docs"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button
            id="playground-tour-step-1"
            variant="secondary"
            icon={<Command />}
            onClick={() => setPaletteOpen(true)}
          >
            Open CommandPalette
          </Button>
          <Button
            id="playground-tour-step-2"
            variant="outline"
            icon={<Compass />}
            onClick={() => {
              setTourStep(0);
              setTourOpen(true);
            }}
          >
            Start 2-Step Tour
          </Button>
        </div>

        <CommandPalette
          open={paletteOpen}
          onOpenChange={setPaletteOpen}
          labels={{
            title: "Playground commands",
            placeholder: "Search commands...",
            noResults: "No matching commands",
          }}
          groups={[
            {
              id: "actions",
              label: "Quick actions",
              items: [
                {
                  id: "toast",
                  label: "Trigger brand toast",
                  icon: <Sparkles />,
                  shortcut: "T",
                  onSelect: () => toast.success("Command executed!", { tone: "brand" }),
                },
                {
                  id: "search",
                  label: "Jump to Storybook docs",
                  icon: <Search />,
                  onSelect: () => {
                    window.location.href = "../storybook/";
                  },
                },
              ],
            },
          ]}
        />

        <Tour
          open={tourOpen}
          onOpenChange={setTourOpen}
          step={tourStep}
          onStepChange={setTourStep}
          labels={{
            next: "Next",
            previous: "Back",
            finish: "Done",
            close: "Close tour",
            progress: (step, total) => `Step ${String(step)} of ${String(total)}`,
          }}
          steps={[
            {
              id: "s1",
              target: "#playground-tour-step-1",
              title: "Command Palette",
              content: "Search and run commands cleanly from the keyboard.",
            },
            {
              id: "s2",
              target: "#playground-tour-step-2",
              title: "Guided Tour",
              content: "Step-by-step spotlight highlighting live DOM targets.",
            },
          ]}
        />
      </DemoCard>
    </div>
  );
}
