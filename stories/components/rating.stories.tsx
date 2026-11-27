import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Rating } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const getValueLabel = (value: number, max: number) => `${String(value)} of ${String(max)} stars`;

// Controlled: the story keeps the rating and prints it under the stars.
const meta = {
  title: "Components/Rating",
  component: Rating,
  args: { "aria-label": "Rate this order", value: 3, onValueChange: fn(), getValueLabel },
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState(initial);
    return (
      <div className="flex flex-col gap-3">
        <Rating
          {...args}
          value={value}
          onValueChange={
            onValueChange
              ? (next) => {
                  setValue(next);
                  onValueChange(next);
                }
              : undefined
          }
        />
        <code className="text-caption text-fg-secondary">value: {value}</code>
      </div>
    );
  },
} satisfies Meta<typeof Rating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** `readOnly` shows a rating as an image whose name says what it is. */
export const ReadOnly: Story = {
  args: { readOnly: true, value: 4 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "Rate this order: 4 of 5 stars" })).toBeVisible();
  },
};

/** A read-only rating labelled by an element on the page (`aria-labelledby`) is named by it and then by the rating, and described by `aria-describedby`. */
export const ReadOnlyLabelled: Story = {
  render: () => (
    <div className="flex flex-col gap-1">
      <span id="rating-average-label" className="text-body-sm font-medium text-fg">
        Average rating
      </span>
      <Rating
        aria-labelledby="rating-average-label"
        aria-describedby="rating-average-hint"
        value={4}
        readOnly
        getValueLabel={getValueLabel}
      />
      <span id="rating-average-hint" className="text-caption text-fg-secondary">
        From 120 reviews
      </span>
    </div>
  ),
  play: async ({ canvas }) => {
    const image = canvas.getByRole("img", { name: "Average rating 4 of 5 stars" });
    await expect(image).toHaveAccessibleDescription("From 120 reviews");
  },
};

/** Read only, the stars sit 2px apart. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(["small", "medium", "large"] as const).map((size) => (
        <Rating key={size} aria-label={size} size={size} value={3} readOnly getValueLabel={getValueLabel} />
      ))}
    </div>
  ),
};

/** Stars that can be chosen are targets of at least 24px: small and medium stars sit in 24px boxes, so they stand further apart. */
export const ChoosableSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(["small", "medium", "large"] as const).map((size) => (
        <Rating key={size} aria-label={size} size={size} value={3} onValueChange={fn()} getValueLabel={getValueLabel} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const targets = [...canvasElement.querySelectorAll("label")];
    await expect(targets).toHaveLength(15);
    for (const target of targets) {
      const box = target.getBoundingClientRect();
      await expect(box.width).toBeGreaterThanOrEqual(24);
      await expect(box.height).toBeGreaterThanOrEqual(24);
    }
  },
};

/** `max` sets how many stars there are. */
export const TenStars: Story = { args: { max: 10, value: 7 } };

export const Disabled: Story = { args: { disabled: true } };

/** Tab enters the group at the chosen star; the arrow keys move and choose. */
export const Keyboard: Story = { ...keyboardFocus('input[type="radio"]:checked') };

/** A click chooses a star and the arrow keys move the choice. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "5 of 5 stars" }));
    await expect(canvas.getByText("value: 5")).toBeVisible();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(5);
    // Up and Down move by one star whichever way the page reads: Up to the star before, Down to the one after.
    await userEvent.keyboard("{ArrowUp}");
    await expect(canvas.getByText("value: 4")).toBeVisible();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(4);
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByText("value: 5")).toBeVisible();
  },
};

/** With `clearable`, a click on the chosen star sets the rating back to 0, and the stars empty at once, under the pointer too. */
export const ClearableInteractions: Story = {
  tags: ["!autodocs"],
  args: { clearable: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "3 of 5 stars" }));
    await expect(canvas.getByText("value: 0")).toBeVisible();
    await expect(canvasElement.querySelectorAll("svg[data-filled]")).toHaveLength(0);
  },
};
