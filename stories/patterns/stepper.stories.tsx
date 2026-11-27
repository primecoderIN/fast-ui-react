import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Stepper } from "@/design-system";

const meta = {
  title: "Patterns/Stepper",
  component: Stepper,
  args: {
    "aria-label": "Checkout progress",
    current: 1,
    labels: { completed: "Completed", error: "Needs attention" },
    steps: [
      { id: "cart", label: "Cart", description: "Review your items" },
      { id: "address", label: "Address", description: "Where to deliver" },
      { id: "payment", label: "Payment", description: "How to pay" },
      { id: "done", label: "Confirmation" },
    ],
  },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Steps before the current one are done, the current one is `aria-current="step"`, the rest are ahead. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole("listitem");
    await expect(items).toHaveLength(4);
    await expect(items[1]).toHaveAttribute("aria-current", "step");
    await expect(items[0]).toHaveTextContent("Completed");
    await expect(items[2]).not.toHaveTextContent("Completed");
  },
};

export const Vertical: Story = { args: { orientation: "vertical", current: 2 } };

/** A step with `error` is red and read with `labels.error`. */
export const WithError: Story = {
  args: {
    current: 2,
    steps: [
      { id: "cart", label: "Cart" },
      { id: "address", label: "Address", error: true },
      { id: "payment", label: "Payment" },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")[1]).toHaveTextContent("Needs attention");
  },
};

/** The current step can have the error too: it is drawn red and read with `labels.error`, and stays `aria-current="step"`. */
export const ErrorOnCurrent: Story = {
  args: {
    current: 1,
    steps: [
      { id: "cart", label: "Cart" },
      { id: "address", label: "Address", error: true },
      { id: "payment", label: "Payment" },
    ],
  },
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole("listitem");
    await expect(items[1]).toHaveAttribute("aria-current", "step");
    await expect(items[1]).toHaveTextContent("Needs attention");
    await expect(items.filter((item) => item.hasAttribute("aria-current"))).toHaveLength(1);
  },
};

export const Finished: Story = { args: { current: 4 } };

/** With `onStepClick`, Tab moves through the steps that are done, and Enter or Space goes back to one. */
export const Keyboard: Story = {
  args: { current: 2, onStepClick: fn() },
  play: async ({ canvasElement, userEvent, args }) => {
    const [cart, address] = [...canvasElement.querySelectorAll("button")];
    if (!cart || !address) throw new Error("Keyboard story: no step buttons");
    cart.focus();
    await expect(cart).toHaveFocus();
    await userEvent.tab();
    await expect(address).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onStepClick).toHaveBeenLastCalledWith(1);
    await userEvent.tab({ shift: true });
    await userEvent.keyboard(" ");
    await expect(args.onStepClick).toHaveBeenLastCalledWith(0);
  },
};

/** With `onStepClick`, the steps that are done are buttons that go back; the current and later ones are not. */
export const GoingBack: Story = {
  args: { current: 2, onStepClick: fn() },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getAllByRole("button")).toHaveLength(2);
    await userEvent.click(canvas.getByRole("button", { name: /^Cart/ }));
    await expect(args.onStepClick).toHaveBeenCalledWith(0);
  },
};
