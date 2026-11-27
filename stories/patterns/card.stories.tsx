import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Card } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Patterns/Card/Card",
  component: Card,
  args: {
    variant: "standard",
    padding: "medium",
    children: (
      <>
        <h3 className="text-body font-semibold">Website redesign</h3>
        <p className="text-body-sm text-fg-secondary">14 tasks · 2 overdue</p>
      </>
    ),
  },
  decorators: [
    (Story) => (
      <div className="max-w-90">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Standard is the default surface, info a notice that belongs to the page, action the one card that invites a click. */
export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Card>
        <h3 className="text-body font-semibold">Standard</h3>
        <p className="text-body-sm text-fg-secondary">White surface on a light border.</p>
      </Card>
      <Card variant="info">
        <h3 className="text-body font-semibold">Info</h3>
        <p className="text-body-sm">The pale brand tint, for a notice.</p>
      </Card>
      <Card variant="action" onClick={fn()}>
        <strong className="text-body font-semibold">Action</strong>
        <span className="text-body-sm">The brand fill, for the one card that invites a click.</span>
      </Card>
    </div>
  ),
};

// A clickable card is one button, whose content is read as its name: plain text, no heading.
const CLICKABLE_CONTENT = (
  <>
    <strong className="text-body font-semibold">Website redesign</strong>
    <span className="text-body-sm text-fg-secondary">14 tasks · 2 overdue</span>
  </>
);

/**
 * With `onClick` the whole card is a button: focusable, Enter and Space click it, and it lifts on hover. Its
 * content is read as the button's name, so it holds plain text; a card with headings or controls of its own
 * puts a button or link inside instead.
 */
export const Clickable: Story = {
  args: { onClick: fn(), children: CLICKABLE_CONTENT },
};

/** `none` is for content that runs edge to edge, such as a table, and brings its own padding. */
export const Padding: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {(["medium", "large", "none"] as const).map((padding) => (
        <Card key={padding} padding={padding}>
          <p className="text-body-sm text-fg-secondary">padding: {padding}</p>
        </Card>
      ))}
    </div>
  ),
};

/** With `onClick` the card is a button: Tab reaches it and Enter or Space clicks it. Without `onClick` it is not focusable. */
export const Keyboard: Story = {
  ...keyboardFocus("[role=\"button\"]"),
  args: { onClick: fn(), children: CLICKABLE_CONTENT },
};

/** A clickable card is one button, named by its text: a click, Enter and Space each call `onClick`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { onClick: fn(), children: CLICKABLE_CONTENT },
  play: async ({ canvas, userEvent, args }) => {
    const card = canvas.getByRole("button", { name: /^Website redesign/ });
    await userEvent.click(card);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await expect(card).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(args.onClick).toHaveBeenCalledTimes(3);
  },
};
