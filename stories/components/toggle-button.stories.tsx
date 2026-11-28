import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Bold, Star } from "lucide-react";
import { ToggleButton } from "@/design-system";
import { keyboardFocus } from "../keyboard";

// Controlled: the story keeps whether the button is pressed.
const meta = {
  title: "Components/ToggleButton",
  component: ToggleButton,
  args: { pressed: false, onPressedChange: fn(), children: "Notify me" },
  render: function Render({ pressed: initial, onPressedChange, ...args }) {
    const [pressed, setPressed] = useState(initial);
    return (
      <ToggleButton
        {...args}
        pressed={pressed}
        onPressedChange={(next) => {
          setPressed(next);
          onPressedChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof ToggleButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Pressed: Story = { args: { pressed: true } };

/** A glyph before the label. */
export const WithIcon: Story = { args: { icon: <Star />, children: "Favourite" } };

/** A glyph alone is a square; `aria-label` is its name. */
export const IconOnly: Story = { args: { icon: <Bold />, children: undefined, "aria-label": "Bold" } };

/** Small is 30px, medium (the default) 42px, large 48px: Button's sizes. */
export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <ToggleButton pressed={false} onPressedChange={() => undefined} size="small">
        Small
      </ToggleButton>
      <ToggleButton pressed onPressedChange={() => undefined} size="medium">
        Medium
      </ToggleButton>
      <ToggleButton pressed={false} onPressedChange={() => undefined} size="large">
        Large
      </ToggleButton>
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };

/** Tab moves to the button; Space or Enter presses it. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** A click presses the button and a second click releases it; `aria-pressed` follows and each change is reported. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole("button", { name: "Notify me" });
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(args.onPressedChange).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard(" ");
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await expect(args.onPressedChange).toHaveBeenLastCalledWith(false);
  },
};
