import { useState, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Slider, type SliderProps } from "@/design-system";
import { keyboardFocus } from "../keyboard";

/** What a story sets: the slider's props, with `value` as where it starts. The story holds the value. */
type Args = Omit<SliderProps<number | number[]>, "value" | "onValueChange"> & {
  value?: number | number[];
  onValueChange: (value: number | number[]) => void;
};

// Controlled: the story keeps the value and prints it under the slider.
const meta = {
  title: "Components/Slider",
  component: Slider as unknown as ComponentType<Args>,
  render: function Render({ value: initial = 40, onValueChange, ...args }: Args) {
    const [value, setValue] = useState(initial);
    return (
      <div className="flex flex-col gap-3">
        <Slider
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
        />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  args: { "aria-label": "Volume", onValueChange: fn() },
  decorators: [
    (Story) => (
      <div className="max-w-90">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** An array is a range: a thumb for each number, named with `thumbLabels`. */
export const Range: Story = {
  args: { value: [20, 60], thumbLabels: ["Minimum price", "Maximum price"], "aria-label": undefined },
};

/** `min`, `max` and `step`; `getValueText` writes the value for a screen reader. */
export const Stepped: Story = {
  args: { value: 15, min: 0, max: 30, step: 5, "aria-label": "Distance", getValueText: (text) => `${text} km` },
};

export const Disabled: Story = { args: { disabled: true } };

/**
 * `invalid` marks the thumb's range input invalid, and `aria-describedby` points it at the text that says why (the
 * story draws that text under the slider), so a screen reader reads both on the thumb.
 */
export const Invalid: Story = {
  args: { value: 95, invalid: true, "aria-describedby": "slider-volume-error" },
  decorators: [
    (Story) => (
      <div className="flex flex-col gap-1">
        <Story />
        <p id="slider-volume-error" className="m-0 text-caption text-error-text">
          Keep the volume under 90 to protect your hearing.
        </p>
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("slider", { name: "Volume" });
    await expect(thumb).toHaveAttribute("aria-invalid", "true");
    await expect(thumb).toHaveAccessibleDescription("Keep the volume under 90 to protect your hearing.");
  },
};

/** A range: each thumb is invalid and described. */
export const InvalidRange: Story = {
  tags: ["!autodocs"],
  args: { ...Range.args, invalid: true, "aria-describedby": "slider-price-error" },
  decorators: [
    (Story) => (
      <div className="flex flex-col gap-1">
        <Story />
        <p id="slider-price-error" className="m-0 text-caption text-error-text">
          Choose a range of at least 10.
        </p>
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    for (const name of ["Minimum price", "Maximum price"]) {
      const thumb = canvas.getByRole("slider", { name });
      await expect(thumb).toHaveAttribute("aria-invalid", "true");
      await expect(thumb).toHaveAccessibleDescription("Choose a range of at least 10.");
    }
  },
};

/** Tab moves to the thumb. The arrow keys move it by `step`, Page Up and Page Down by `largeStep`, Home and End to the ends. */
export const Keyboard: Story = { ...keyboardFocus('input[type="range"]') };

/** The arrow keys move the thumb, and each move is reported. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const thumb = canvas.getByRole("slider", { name: "Volume" });
    await expect(thumb).toHaveValue("40");
    thumb.focus();
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await expect(thumb).toHaveValue("42");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(42);
    await userEvent.keyboard("{End}");
    await expect(thumb).toHaveValue("100");
    await userEvent.keyboard("{Home}");
    await expect(thumb).toHaveValue("0");
    await expect(canvas.getByText("value: 0")).toBeVisible();
  },
};

/** The two thumbs of a range move on their own and each carries its own name. */
export const RangeInteractions: Story = {
  ...Range,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const minimum = canvas.getByRole("slider", { name: "Minimum price" });
    const maximum = canvas.getByRole("slider", { name: "Maximum price" });
    minimum.focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(canvas.getByText("value: [21,60]")).toBeVisible();
    maximum.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByText("value: [21,59]")).toBeVisible();
  },
};
