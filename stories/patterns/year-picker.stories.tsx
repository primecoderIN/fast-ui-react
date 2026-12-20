import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { YearPicker } from "@/design-system";
import { keyboardFocus, readingKeys } from "../keyboard";

const meta = {
  title: "Patterns/YearPicker",
  component: YearPicker,
  args: {
    value: 2026,
    onValueChange: () => {},
    "aria-label": "Fiscal year",
  },
  render: function Render(args) {
    const [value, setValue] = useState<number | null>(args.value);
    return <YearPicker {...args} value={value} onValueChange={setValue} />;
  },
} satisfies Meta<typeof YearPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A decade grid for picking a year. */
export const Playground: Story = {};

/** `min` and `max` restrict selectable years and disable out-of-range decade buttons. */
export const Bounded: Story = {
  args: {
    value: 2026,
    min: 2022,
    max: 2028,
  },
};

/** Roving focus lands on the chosen year; arrows step years and Page Up/Down step decades. */
export const Keyboard: Story = {
  ...keyboardFocus("[data-focus-target]"),
};

/** Verifies selection, bounds enforcement and decade stepping. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render() {
    const [year, setYear] = useState<number | null>(2026);
    return (
      <div className="flex flex-col items-start gap-2">
        <YearPicker value={year} onValueChange={setYear} min={2022} max={2035} aria-label="Fiscal year" />
        <p className="m-0 text-body-sm text-fg-secondary">Selected: {year ?? "none"}</p>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const y2026 = canvas.getByRole("button", { name: "2026" });
    await expect(y2026).toHaveAttribute("aria-pressed", "true");

    const y2020 = canvas.getByRole("button", { name: "2020" });
    await expect(y2020).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(y2020);
    await expect(canvas.getByText("Selected: 2026")).toBeVisible();

    y2026.focus();
    await userEvent.keyboard(`${readingKeys().next}{Enter}`);
    await expect(canvas.getByText("Selected: 2027")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Next decade" }));
    await userEvent.click(canvas.getByRole("button", { name: "2032" }));
    await expect(canvas.getByText("Selected: 2032")).toBeVisible();
  },
};
