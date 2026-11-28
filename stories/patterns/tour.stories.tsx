import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor } from "storybook/test";
import { Button, Tour, type TourStep } from "@/design-system";
import { findOpenPopup } from "../popup";

const STEPS: readonly TourStep[] = [
  { id: "new", target: "#tour-new", title: "Create an order", content: "Start a new order from here." },
  {
    id: "search",
    target: "[data-tour='search']",
    title: "Find anything",
    content: "Search orders, customers and products.",
  },
  {
    id: "account",
    target: () => document.getElementById("tour-account"),
    title: "Your account",
    content: "Settings and sign out.",
  },
];

const labels = {
  next: "Next",
  previous: "Back",
  finish: "Done",
  close: "Close tour",
  progress: (step: number, total: number) => `Step ${String(step)} of ${String(total)}`,
};

// The app decides when to show the tour and which step: the story keeps both.
const meta = {
  title: "Patterns/Tour",
  component: Tour,
  parameters: { layout: "fullscreen" },
  args: { steps: STEPS, labels, open: true, step: 0, onOpenChange: fn(), onStepChange: fn() },
  render: function Render({ open: initialOpen, step: initialStep, onOpenChange, onStepChange, ...args }) {
    const [open, setOpen] = useState(initialOpen);
    const [step, setStep] = useState(initialStep);
    return (
      <div className="flex min-h-80 flex-col gap-6 p-8">
        <div className="flex items-center gap-3">
          <Button id="tour-new" variant="primary">
            New order
          </Button>
          <input
            data-tour="search"
            aria-label="Search"
            placeholder="Search"
            className="h-10.5 rounded-md border border-line px-3 text-body-sm"
          />
          <span className="flex-1" />
          <Button id="tour-account" variant="secondary">
            Account
          </Button>
        </div>
        <Button
          variant="subtle"
          onClick={() => {
            setStep(0);
            setOpen(true);
          }}
        >
          Start the tour
        </Button>
        <Tour
          {...args}
          open={open}
          step={step}
          onOpenChange={(next) => {
            setOpen(next);
            onOpenChange(next);
          }}
          onStepChange={(next) => {
            setStep(next);
            onStepChange(next);
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof Tour>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Left open so the accessibility check reads the card: it points at the first target, with a ring and a dimmed page. */
export const Playground: Story = {
  play: async () => {
    const card = await findOpenPopup("dialog", { name: "Create an order" });
    await expect(card).toHaveTextContent("Step 1 of 3");
    await expect(screen.queryByRole("button", { name: "Back" })).not.toBeInTheDocument();
  },
};

/**
 * The focus starts on Next, so Enter goes on. On each later step the focus moves to the step's title, so a screen
 * reader reads it, and Tab goes on to the buttons. Escape ends the tour, and the focus goes back where it was.
 */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  args: { open: false },
  play: async ({ canvas, userEvent, args }) => {
    const start = canvas.getByRole("button", { name: "Start the tour" });
    start.focus();
    await userEvent.keyboard("{Enter}");
    await findOpenPopup("dialog", { name: "Create an order" });
    await waitFor(() => expect(screen.getByRole("button", { name: "Next" })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("heading", { name: "Find anything" })).toHaveFocus());
    await expect(args.onStepChange).toHaveBeenLastCalledWith(1);
    // Back goes away on the first step: the focus is on the title, not lost.
    await userEvent.tab();
    await userEvent.tab();
    await expect(screen.getByRole("button", { name: "Back" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("heading", { name: "Create an order" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(start).toHaveFocus());
  },
};

/** The buttons go on and back; a target may be a selector or a function; the last step's button ends the tour. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ userEvent, args }) => {
    await findOpenPopup("dialog", { name: "Create an order" });
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Find anything" })).toBeVisible());
    await expect(args.onStepChange).toHaveBeenLastCalledWith(1);
    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Create an order" })).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Find anything" })).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Your account" })).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

/** Escape and the close button end the tour; a click on the page does not. */
export const EndingInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await findOpenPopup("dialog", { name: "Create an order" });
    await userEvent.click(canvas.getByLabelText("Search"));
    await expect(screen.getByRole("dialog", { name: "Create an order" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await userEvent.click(canvas.getByRole("button", { name: "Start the tour" }));
    await findOpenPopup("dialog", { name: "Create an order" });
    await userEvent.click(screen.getByRole("button", { name: "Close tour" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};
