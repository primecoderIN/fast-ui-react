import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { useForm } from "react-hook-form";
import { FolderKanban, Trash2 } from "lucide-react";
import { Button, Dialog } from "@/design-system";
import { FormSelectField, FormTextField } from "@/design-system/forms";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const meta = {
  title: "Patterns/Dialog",
  component: Dialog,
  args: {
    open: false,
    onOpenChange: fn(),
    title: "Rename project",
    eyebrow: "Project settings",
    icon: <FolderKanban />,
    closeLabel: "Close",
    size: "narrow",
    modalType: "modal",
    children: (
      <p className="text-body-sm text-fg-secondary">
        The project keeps its members and tasks; only its name changes.
      </p>
    ),
  },
  // Controlled: the story opens it from a button and closes it from the footer.
  render: function Render({ open: initial, onOpenChange, ...args }) {
    const [open, setOpen] = useState(initial);
    const change = (next: boolean) => {
      setOpen(next);
      onOpenChange(next);
    };
    return (
      <>
        <Button
          variant="primary"
          onClick={() => {
            change(true);
          }}
        >
          Open dialog
        </Button>
        <Dialog
          {...args}
          open={open}
          onOpenChange={change}
          actions={
            <>
              <Button
                onClick={() => {
                  change(false);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  change(false);
                }}
              >
                Save
              </Button>
            </>
          }
        />
      </>
    );
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Footer actions go in the order given, Cancel first. */
export const Playground: Story = {};

/** A dialog with fields opens with the cursor in the first one. */
export const WithForm: Story = {
  args: { title: "New project", size: "default" },
  render: function Render({ onOpenChange, ...args }) {
    const [open, setOpen] = useState(false);
    const { control, handleSubmit } = useForm({ defaultValues: { name: "", team: "" } });
    const change = (next: boolean) => {
      setOpen(next);
      onOpenChange(next);
    };
    const save = handleSubmit(() => {
      change(false);
    });
    return (
      <>
        <Button
          variant="primary"
          onClick={() => {
            change(true);
          }}
        >
          New project
        </Button>
        <Dialog
          {...args}
          open={open}
          onOpenChange={change}
          actions={
            <>
              <Button
                onClick={() => {
                  change(false);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  void save();
                }}
              >
                Create project
              </Button>
            </>
          }
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <FormTextField control={control} name="name" label="Project name" size="large" required />
            <FormSelectField
              control={control}
              name="team"
              label="Team"
              size="large"
              placeholder="Choose a team"
              options={[
                { value: "design", label: "Design" },
                { value: "engineering", label: "Engineering" },
              ]}
            />
          </div>
        </Dialog>
      </>
    );
  },
};

/**
 * `modalType="alert"`: a decision that must be answered. A click outside and Escape do not dismiss it,
 * and it is announced as an alert dialog.
 */
export const Alert: Story = {
  args: {
    modalType: "alert",
    title: "Delete project?",
    eyebrow: undefined,
    icon: <Trash2 />,
    closeLabel: undefined,
    children: (
      <p className="text-body-sm text-fg-secondary">
        Its 12 tasks are deleted with it. This cannot be undone.
      </p>
    ),
  },
};

/** When the dialog opens, focus moves to its first field (or its first control) and stays inside while it is open. Escape closes it, except an alert dialog, and focus returns to the button that opened it. On a narrow screen the dialog takes the width of the screen less 18px on each side. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/**
 * The button opens the dialog with focus inside it. Cancel closes it, so does the close button named by
 * `closeLabel`, and so does Escape, which returns focus to the button.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const open = canvas.getByRole("button", { name: "Open dialog" });
    await userEvent.click(open);
    const dialog = await findOpenPopup("dialog", { name: "Rename project" });
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await userEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);

    await userEvent.click(open);
    const again = await findOpenPopup("dialog", { name: "Rename project" });
    await userEvent.click(within(again).getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);

    await userEvent.click(open);
    await findOpenPopup("dialog", { name: "Rename project" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(open).toHaveFocus();
  },
};

/** With fields, the dialog opens with the cursor in the first one, and Tab keeps focus inside the dialog. */
export const FormInteractions: Story = {
  ...WithForm,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "New project" }));
    const dialog = await findOpenPopup("dialog", { name: "New project" });
    await waitFor(() => expect(within(dialog).getByRole("textbox", { name: "Project name" })).toHaveFocus());
    // Past the last control, Tab lands on a guard at the dialog's edge that sends focus back inside.
    for (let press = 0; press < 6; press += 1) {
      await userEvent.tab();
      await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    }
  },
};

/**
 * An alert dialog is announced as one and must be answered: Escape and a click outside leave it open, and
 * only its own buttons close it.
 */
export const AlertInteractions: Story = {
  ...Alert,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = await findOpenPopup("alertdialog", { name: "Delete project?" });
    await userEvent.keyboard("{Escape}");
    await userEvent.click(document.body);
    await expect(dialog).toBeVisible();
    await expect(args.onOpenChange).not.toHaveBeenCalledWith(false);
    await userEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
  },
};
