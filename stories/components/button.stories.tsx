import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Download, MoreHorizontal, Plus, Trash2 } from "lucide-react";
import { Button } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "Save changes", variant: "primary", size: "medium" },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Primary once per view, for the main action; secondary (the default) for the rest. */
export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="tertiary">Tertiary</Button>
      <Button variant="subtle">Subtle</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="icon" aria-label="More actions" icon={<MoreHorizontal />} />
    </div>
  ),
};

/** Small is 30px, medium 42px, large 48px. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary" size="small">
        Small
      </Button>
      <Button variant="primary" size="medium">
        Medium
      </Button>
      <Button variant="primary" size="large">
        Large
      </Button>
    </div>
  ),
};

/** The icon is sized by the button. A button with no children is a square and needs an `aria-label`. */
export const WithIcon: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary" icon={<Plus />}>
        Add item
      </Button>
      <Button icon={<Download />} iconPosition="after">
        Export
      </Button>
      <Button variant="destructive" icon={<Trash2 />}>
        Delete
      </Button>
      <Button aria-label="Download" icon={<Download />} />
      <Button size="small" variant="icon" aria-label="More actions" icon={<MoreHorizontal />} />
    </div>
  ),
};

/**
 * `isLoading` shows a spinner and ignores clicks; `disabledFocusable` looks disabled but stays in the
 * tab order. Both keep focus on the button. `disabled` removes it from the tab order.
 */
export const States: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary" isLoading>
        Saving
      </Button>
      <Button variant="primary" disabled>
        Disabled
      </Button>
      <Button variant="primary" disabledFocusable>
        Disabled, focusable
      </Button>
      <Button disabled>Disabled</Button>
    </div>
  ),
};

/** Tab moves to the button and Enter or Space presses it. The focus ring shows for keyboard focus only. A busy (`isLoading`) or `disabledFocusable` button stays in the tab order, so focus is not lost while it works; `disabled` takes it out. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** A click and Enter both call `onClick`. Tab still reaches a `disabledFocusable` button, which ignores both. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { onClick: fn() },
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args} />
      <Button onClick={args.onClick} disabledFocusable>
        Disabled, focusable
      </Button>
    </div>
  ),
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save changes" }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(2);

    const disabled = canvas.getByRole("button", { name: "Disabled, focusable" });
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    await userEvent.tab();
    await expect(disabled).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.click(disabled);
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

// The form's submit handler, kept here so the story can check whether a button submitted the form.
const onFormSubmit = fn().mockName("submit");

/**
 * A busy button (`isLoading`) is marked busy, keeps its focus and ignores clicks. Inside a form a button does
 * not submit it unless it is given `type="submit"`.
 */
export const BusyAndFormInteractions: Story = {
  tags: ["!autodocs"],
  args: { onClick: fn() },
  render: (args) => (
    <form
      className="flex flex-wrap items-center gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        onFormSubmit();
      }}
    >
      <Button onClick={args.onClick} isLoading>
        Saving
      </Button>
      <Button onClick={args.onClick}>Preview</Button>
      <Button type="submit" variant="primary">
        Submit
      </Button>
    </form>
  ),
  play: async ({ canvas, userEvent, args }) => {
    onFormSubmit.mockClear();
    const busy = canvas.getByRole("button", { name: "Saving" });
    await expect(busy).toHaveAttribute("aria-busy", "true");
    await expect(busy).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(busy);
    await expect(args.onClick).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(busy).toHaveFocus();

    await userEvent.click(canvas.getByRole("button", { name: "Preview" }));
    await expect(args.onClick).toHaveBeenCalledOnce();
    await expect(onFormSubmit).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Submit" }));
    await expect(onFormSubmit).toHaveBeenCalledOnce();
  },
};
