import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { CheckboxBox } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Components/CheckboxBox",
  component: CheckboxBox,
  args: { checked: false, onCheckedChange: fn(), "aria-label": "Select row", size: "medium" },
  // Controlled: the story keeps the state.
  render: function Render({ checked: initial, onCheckedChange, ...args }) {
    const [checked, setChecked] = useState(initial);
    return (
      <CheckboxBox
        {...args}
        checked={checked}
        onCheckedChange={(next) => {
          setChecked(next);
          onCheckedChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof CheckboxBox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The square alone, for table selection. In a form, use FormCheckboxField, which adds the label. */
export const Playground: Story = {};

/** Unchecked, checked, mixed (`indeterminate`) and disabled, at 17px and at 20px (`size="large"`). */
export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(["medium", "large"] as const).map((size) => (
        <div key={size} className="flex items-center gap-4">
          <CheckboxBox size={size} checked={false} onCheckedChange={fn()} aria-label="Unchecked" />
          <CheckboxBox size={size} checked onCheckedChange={fn()} aria-label="Checked" />
          <CheckboxBox size={size} checked={false} indeterminate onCheckedChange={fn()} aria-label="Some selected" />
          <CheckboxBox size={size} checked={false} disabled onCheckedChange={fn()} aria-label="Disabled" />
          <CheckboxBox size={size} checked disabled onCheckedChange={fn()} aria-label="Checked, disabled" />
        </div>
      ))}
    </div>
  ),
};

/** Tab moves to the box and Space toggles it. Give a box with no visible label an `aria-label`. */
export const Keyboard: Story = {
  ...keyboardFocus("[role=\"checkbox\"]"),
};

/** A click checks the box and Space unchecks it; each change reaches `onCheckedChange`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const box = canvas.getByRole("checkbox", { name: "Select row" });
    await userEvent.click(box);
    await expect(box).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard(" ");
    await expect(box).not.toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(false);
  },
};

/** A mixed box (`indeterminate`) reads as partly checked; a disabled box ignores a click. */
export const StateInteractions: Story = {
  ...States,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const [mixed] = canvas.getAllByRole("checkbox", { name: "Some selected" });
    await expect(mixed).toHaveAttribute("aria-checked", "mixed");
    await expect(mixed).toBePartiallyChecked();
    const [disabled] = canvas.getAllByRole("checkbox", { name: "Disabled" });
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    if (disabled) await userEvent.click(disabled);
    await expect(disabled).not.toBeChecked();
  },
};
