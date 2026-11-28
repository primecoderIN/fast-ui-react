import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import { Accordion } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Patterns/Accordion",
  component: Accordion,
  args: {
    onValueChange: fn(),
    items: [
      { value: "shipping", title: "Shipping", content: "Orders leave the warehouse within one working day." },
      { value: "returns", title: "Returns", content: "Return anything within 30 days for a full refund." },
      { value: "warranty", title: "Warranty", content: "Every product has a two year warranty." },
      { value: "gift", title: "Gift cards", content: "Not available in this region.", disabled: true },
    ],
  },
  decorators: [
    (Story) => (
      <div className="max-w-120">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One section open at a time: opening another closes the first. */
export const Playground: Story = {
  args: { defaultValue: ["shipping"] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Shipping" })).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText(/within one working day/)).toBeVisible();
  },
};

/** `multiple` lets any number of sections stay open. */
export const Multiple: Story = { args: { multiple: true, defaultValue: ["shipping", "returns"] } };

/** `headingLevel` sets the level of the section headings, so the page's outline stays in order. */
export const HeadingLevel: Story = {
  args: { headingLevel: 2 },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("heading", { level: 2 })).toHaveLength(4);
  },
};

/** The page keeps the open sections: `value` and `onValueChange`. */
export const Controlled: Story = { args: { value: ["warranty"] } };

export const Disabled: Story = { args: { disabled: true } };

/** Tab moves to the first heading; the down and up arrow keys move between headings, Home and End to the first and last; Enter or Space opens. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** Opening a section closes the other (one at a time), a disabled one cannot be opened, and the arrow keys move focus. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { defaultValue: ["shipping"] },
  play: async ({ canvas, userEvent, args }) => {
    const shipping = canvas.getByRole("button", { name: "Shipping" });
    const returns = canvas.getByRole("button", { name: "Returns" });
    await userEvent.click(returns);
    await expect(returns).toHaveAttribute("aria-expanded", "true");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["returns"]);
    await waitFor(() => expect(shipping).toHaveAttribute("aria-expanded", "false"));

    await expect(canvas.getByRole("button", { name: "Gift cards" })).toBeDisabled();

    shipping.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(returns).toHaveFocus();
    // The disabled "Gift cards" is skipped, and the ends do not wrap.
    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("button", { name: "Warranty" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("button", { name: "Warranty" })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(shipping).toHaveFocus();
  },
};

/**
 * An accordion in a section of another: the arrow keys move among the inner headings only, and do not also move
 * the outer accordion's focus. From the last inner heading Down stays put rather than jumping to the outer ones.
 */
export const NestedInteractions: Story = {
  tags: ["!autodocs"],
  args: {
    defaultValue: ["shipping"],
    items: [
      {
        value: "shipping",
        title: "Shipping",
        content: (
          <Accordion
            headingLevel={4}
            defaultValue={[]}
            items={[
              { value: "standard", title: "Standard delivery", content: "Three to five working days." },
              { value: "express", title: "Express delivery", content: "The next working day." },
            ]}
          />
        ),
      },
      { value: "returns", title: "Returns", content: "Return anything within 30 days for a full refund." },
    ],
  },
  play: async ({ canvas, userEvent }) => {
    const standard = await canvas.findByRole("button", { name: "Standard delivery" });
    const express = canvas.getByRole("button", { name: "Express delivery" });
    standard.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(express).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(express).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(standard).toHaveFocus();

    const shipping = canvas.getByRole("button", { name: "Shipping" });
    shipping.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("button", { name: "Returns" })).toHaveFocus();
  },
};
