import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { useForm } from "react-hook-form";
import { Calendar, ChartLine, FolderKanban, House, ListFilter, Menu, Settings } from "lucide-react";
import { Button, Drawer } from "@/design-system";
import { FormSelectField, FormTextField } from "@/design-system/forms";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const meta = {
  title: "Patterns/Drawer",
  component: Drawer,
  args: { open: false, onOpenChange: fn(), title: "Filters", icon: <ListFilter />, children: null },
  parameters: {
    docs: {
      description: {
        component: [
          'A full-height panel that slides in at one edge over a dimmed page. `side="end"` (the default) suits',
          'filters and details; `side="start"` suits navigation on a narrow screen. A header carries the title, a',
          "glyph and an action; `hideTitle` keeps the title for assistive technology only. With `onSubmit` the",
          "content and footer are one form. The edges follow the text direction.",
        ].join(" "),
      },
    },
  },
  // A filter panel: fields in a form, Reset in the header and Apply in the footer.
  render: function Render({ open: initial, onOpenChange, ...args }) {
    const [open, setOpen] = useState(initial);
    const { control, handleSubmit, reset } = useForm({ defaultValues: { keyword: "", status: "all" } });
    const change = (next: boolean) => {
      setOpen(next);
      onOpenChange(next);
    };
    return (
      <>
        <Button
          icon={<ListFilter />}
          onClick={() => {
            change(true);
          }}
        >
          Filters
        </Button>
        <Drawer
          {...args}
          open={open}
          onOpenChange={change}
          headerAction={
            <Button
              variant="tertiary"
              size="small"
              onClick={() => {
                reset();
              }}
            >
              Reset
            </Button>
          }
          onSubmit={(event) => {
            void handleSubmit(() => {
              change(false);
            })(event);
          }}
          footer={
            <Button type="submit" variant="primary" className="w-full">
              Apply
            </Button>
          }
        >
          <FormTextField control={control} name="keyword" label="Keyword" placeholder="e.g. invoice" />
          <FormSelectField
            control={control}
            name="status"
            label="Status"
            options={[
              { value: "all", label: "All" },
              { value: "active", label: "Active" },
              { value: "archived", label: "Archived" },
            ]}
          />
        </Drawer>
      </>
    );
  },
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** At the end edge, with `onSubmit`: the content and footer are one form, so Enter in a field applies it. */
export const Playground: Story = {};

/** Focus moves to the first field when it opens and stays inside while it is open. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/**
 * The drawer opens with the cursor in its first field. With `onSubmit` its content is a form, so Enter in a
 * field submits it (here the submit closes the drawer). A click on the page closes it, and so does Escape,
 * with focus back on the button; each reports the close through `onOpenChange`.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const open = canvas.getByRole("button", { name: "Filters" });
    await userEvent.click(open);
    const drawer = await findOpenPopup("dialog", { name: "Filters" });
    const keyword = within(drawer).getByLabelText("Keyword");
    await waitFor(() => expect(keyword).toHaveFocus());
    await expect(keyword.closest("form")).not.toBeNull();
    await userEvent.type(keyword, "invoice{Enter}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);

    await userEvent.click(open);
    await findOpenPopup("dialog", { name: "Filters" });
    await userEvent.click(document.body);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);

    await userEvent.click(open);
    await findOpenPopup("dialog", { name: "Filters" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(open).toHaveFocus();
  },
};

/** Without `onSubmit` the content is not a form: Enter in a field submits nothing, and the footer's buttons act on their own. */
export const WithoutForm: Story = {
  render: function Render({ open: initial, onOpenChange, ...args }) {
    const [open, setOpen] = useState(initial);
    const { control } = useForm({ defaultValues: { keyword: "" } });
    const change = (next: boolean) => {
      setOpen(next);
      onOpenChange(next);
    };
    return (
      <>
        <Button
          icon={<ListFilter />}
          onClick={() => {
            change(true);
          }}
        >
          Filters
        </Button>
        <Drawer
          {...args}
          open={open}
          onOpenChange={change}
          footer={
            <Button
              className="w-full"
              onClick={() => {
                change(false);
              }}
            >
              Done
            </Button>
          }
        >
          <FormTextField control={control} name="keyword" label="Keyword" placeholder="e.g. invoice" />
        </Drawer>
      </>
    );
  },
};

/** Enter in a field leaves the drawer open, as there is no form to submit. */
export const WithoutFormInteractions: Story = {
  ...WithoutForm,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
    const drawer = await findOpenPopup("dialog", { name: "Filters" });
    const keyword = within(drawer).getByLabelText("Keyword");
    await waitFor(() => expect(keyword).toHaveFocus());
    await expect(drawer.querySelector("form")).toBeNull();
    await userEvent.type(keyword, "invoice{Enter}");
    await expect(drawer).toBeVisible();
    await userEvent.click(within(drawer).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

const LINKS = [
  { label: "Home", Icon: House },
  { label: "Projects", Icon: FolderKanban },
  { label: "Calendar", Icon: Calendar },
  { label: "Reports", Icon: ChartLine },
  { label: "Settings", Icon: Settings },
];

/**
 * Navigation on a narrow screen: at the start edge (the right, right to left), with the title for assistive
 * technology only and no padding, as the navigation brings its own. Closing it when a link is followed is the
 * caller's: these links call `onOpenChange(false)`.
 */
export const Navigation: Story = {
  args: { title: "Navigation", side: "start", hideTitle: true, padding: "none", icon: undefined },
  render: function Render({ open: initial, onOpenChange, ...args }) {
    const [open, setOpen] = useState(initial);
    const change = (next: boolean) => {
      setOpen(next);
      onOpenChange(next);
    };
    return (
      <>
        <Button
          aria-label="Open navigation"
          icon={<Menu />}
          onClick={() => {
            change(true);
          }}
        />
        <Drawer {...args} open={open} onOpenChange={change}>
          <nav aria-label="Main" className="flex flex-col gap-1 p-4">
            {LINKS.map(({ label, Icon }) => (
              <a
                key={label}
                href={`#${label.toLowerCase()}`}
                className="flex items-center gap-3 rounded-tile px-3 py-2.5 text-body-sm text-fg-secondary hover:bg-primary-light hover:text-primary-text"
                onClick={(event) => {
                  event.preventDefault();
                  change(false);
                }}
              >
                <Icon className="size-4.5" />
                {label}
              </a>
            ))}
          </nav>
        </Drawer>
      </>
    );
  },
};

/**
 * The menu button opens the drawer, named by `title` though the title is not drawn, with focus inside it. A
 * click on the page closes it, and so does Escape, with focus back on the button.
 */
export const NavigationInteractions: Story = {
  ...Navigation,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const open = canvas.getByRole("button", { name: "Open navigation" });
    await userEvent.click(open);
    const drawer = await findOpenPopup("dialog", { name: "Navigation" });
    await waitFor(() => expect(drawer).toContainElement(document.activeElement as HTMLElement));
    await expect(within(drawer).getByRole("navigation", { name: "Main" })).toBeVisible();
    await userEvent.click(document.body);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);

    await userEvent.click(open);
    await findOpenPopup("dialog", { name: "Navigation" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(open).toHaveFocus();
  },
};
