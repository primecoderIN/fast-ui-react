import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor, within } from "storybook/test";
import { useAppToast, Button } from "@/design-system";
import { findOpenPopup } from "../popup";

// One story on the docs page: there every story mounts its own DesignSystemProvider, and each provider's
// toaster would show the same toast. The other stories are left off it.
const meta = {
  title: "Components/Toast",
  parameters: {
    docs: {
      description: {
        component: [
          "Raise a toast from any component with `useAppToast()`: `toast.success(message)`, `error`, `warning`, `info`.",
          "The toaster itself is hosted once by `DesignSystemProvider`, which takes the titles and the dismiss label",
          "in the user's language (`toastLabels`). A toast stays 5 seconds, its life bar pausing while the pointer or",
          "focus is on the stack; at most 4 are shown. Passing an `id` replaces the visible toast with that id",
          "instead of stacking another. Toasts are announced without taking focus: errors at once, the rest at the next pause.",
          "F6 moves focus into the stack, where Tab reaches each dismiss button.",
        ].join(" "),
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** A button for each kind, and one that raises a toast with the same `id` again, which replaces it. */
export const Playground: Story = {
  render: function Render() {
    const toast = useAppToast();
    return (
      <div className="flex flex-wrap gap-3">
        <Button
          onClick={() => {
            toast.success("Your changes were saved.");
          }}
        >
          Success
        </Button>
        <Button
          onClick={() => {
            toast.error("The server did not respond. Try again in a minute.");
          }}
        >
          Error
        </Button>
        <Button
          onClick={() => {
            toast.warning("Two items need your attention.");
          }}
        >
          Warning
        </Button>
        <Button
          onClick={() => {
            toast.info("A new version is available.");
          }}
        >
          Info
        </Button>
        <Button
          variant="primary"
          onClick={() => {
            toast.info("Your workspace branding is active.", { tone: "brand" });
          }}
        >
          Brand
        </Button>
        <Button
          variant="subtle"
          onClick={() => {
            toast.info(`Synced at ${String(Date.now()).slice(-5)}`, { id: "sync" });
          }}
        >
          Same id (replaces)
        </Button>
      </div>
    );
  },
};

/**
 * A toast appears in the notifications region, named by its title, and its dismiss button removes it. An
 * error is announced as an alert.
 */
export const Interactions: Story = {
  ...Playground,
  tags: ["!autodocs"],
  // The error toast stays aria-hidden until it takes focus, though Tab can reach it: Base UI announces it through
  // a separate alert instead. The accessibility check lists that, by design, without failing the story.
  parameters: { a11y: { test: "todo" } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Success" }));
    const notifications = screen.getByRole("region", { name: "Notifications" });
    const toast = await findOpenPopup("dialog", { name: "Success" });
    await expect(notifications).toContainElement(toast);
    await expect(toast).toHaveTextContent("Your changes were saved.");
    await userEvent.hover(toast);
    await userEvent.click(await within(toast).findByRole("button", { name: "Dismiss notification" }));
    await waitFor(() => expect(within(notifications).queryByRole("dialog")).not.toBeInTheDocument());

    await userEvent.click(canvas.getByRole("button", { name: "Error" }));
    await expect(await screen.findByRole("alert")).toHaveTextContent("The server did not respond.");

    await userEvent.click(canvas.getByRole("button", { name: "Brand" }));
    const brandToast = await findOpenPopup("dialog", { name: "Update" });
    await expect(brandToast).toHaveTextContent("Your workspace branding is active.");
  },
};

/** The toasts the region shows, leaving out those pushed past the limit (still leaving, but hidden). */
const shownToasts = (region: HTMLElement) =>
  region.querySelectorAll(":is([role='dialog'], [role='alertdialog']):not([data-limited])");

/**
 * F6 moves the focus into the stack of toasts. There Tab reaches the toast, then its dismiss button, and Enter
 * dismisses it; the focus goes back where it was.
 */
export const Keyboard: Story = {
  ...Playground,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const success = canvas.getByRole("button", { name: "Success" });
    success.focus();
    await userEvent.keyboard("{Enter}");
    const toast = await findOpenPopup("dialog", { name: "Success" });
    const notifications = screen.getByRole("region", { name: "Notifications" });
    await userEvent.keyboard("{F6}");
    await expect(notifications).toHaveFocus();
    await userEvent.tab();
    await waitFor(() => expect(toast).toHaveFocus());
    await userEvent.tab();
    await expect(within(toast).getByRole("button", { name: "Dismiss notification" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(within(notifications).queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(success).toHaveFocus());
  },
};

/**
 * A toast raised with the `id` of a visible one replaces it instead of stacking a second, and starts its time
 * again: the life bar under it restarts.
 */
export const SameIdInteractions: Story = {
  ...Playground,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Same id (replaces)" });
    await userEvent.click(button);
    const toast = await findOpenPopup("dialog", { name: "Update" });
    const bar = toast.querySelector("i");
    await expect(bar).not.toBeNull();
    await userEvent.click(button);
    const notifications = screen.getByRole("region", { name: "Notifications" });
    await waitFor(() => expect(shownToasts(notifications)).toHaveLength(1));
    // A new bar element: its animation starts from full again.
    await waitFor(() => expect(toast.querySelector("i")).not.toBe(bar));
  },
};

/** At most four toasts show; a fifth and sixth push out the oldest. */
export const LimitInteractions: Story = {
  ...Playground,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    for (const kind of ["Success", "Warning", "Info", "Success", "Warning", "Info"]) {
      await userEvent.click(canvas.getByRole("button", { name: kind }));
    }
    const notifications = screen.getByRole("region", { name: "Notifications" });
    await waitFor(() => expect(shownToasts(notifications)).toHaveLength(4));
  },
};

/**
 * The toaster's words come from `DesignSystemProvider`'s `toastLabels`, in the user's language: each kind's
 * title, the dismiss button's name and the region's name.
 */
export const TranslatedLabels: Story = {
  tags: ["!autodocs"],
  parameters: {
    toastLabels: {
      titles: { success: "Erfolg", warning: "Achtung", error: "Fehlgeschlagen", info: "Hinweis" },
      dismiss: "Benachrichtigung schließen",
      region: "Benachrichtigungen",
    },
  },
  render: function Render() {
    const toast = useAppToast();
    return (
      <Button
        onClick={() => {
          toast.success("Die Änderungen wurden gespeichert.");
        }}
      >
        Speichern
      </Button>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Speichern" }));
    const notifications = screen.getByRole("region", { name: "Benachrichtigungen" });
    const toast = await findOpenPopup("dialog", { name: "Erfolg" });
    await expect(notifications).toContainElement(toast);
    await userEvent.hover(toast);
    await expect(await within(toast).findByRole("button", { name: "Benachrichtigung schließen" })).toBeInTheDocument();
  },
};
