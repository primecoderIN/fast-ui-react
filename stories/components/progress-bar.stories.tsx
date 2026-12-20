import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { ProgressBar, type ProgressTone } from "@/design-system";

const meta = {
  title: "Components/ProgressBar",
  component: ProgressBar,
  args: { label: "Loading" },
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Indeterminate: the block slides the way the text runs, so it reverses in right-to-left. With reduced motion
 * the block stays still and the whole bar shows, faded.
 */
export const Playground: Story = {};

/** With a numeric `value`, the bar fills determinately from 0 to `max` and can show its label and formatted value. */
export const Determinate: Story = {
  args: {
    label: "Uploading invoices",
    value: 64,
    showLabel: true,
    displayValue: "64%",
  },
};

const TONES: readonly ProgressTone[] = ["primary", "success", "warning", "error"];

/** Semantic tones for active, completed, caution and failed progress. */
export const Tones: Story = {
  render: () => (
    <div className="flex max-w-120 flex-col gap-4">
      {TONES.map((tone, index) => (
        <ProgressBar
          key={tone}
          label={`Status: ${tone}`}
          value={(index + 1) * 25}
          tone={tone}
          showLabel
          displayValue={`${String((index + 1) * 25)}%`}
        />
      ))}
    </div>
  ),
};

/** Track thicknesses: `thin` (2px), `medium` (6px) and `large` (10px). */
export const Sizes: Story = {
  render: () => (
    <div className="flex max-w-120 flex-col gap-4">
      <ProgressBar label="Thin" value={45} size="thin" showLabel />
      <ProgressBar label="Medium" value={65} size="medium" showLabel />
      <ProgressBar label="Large" value={85} size="large" showLabel />
    </div>
  ),
};

/** Along the top edge of a card while its content refreshes. */
export const InACard: Story = {
  render: (args) => (
    <div className="max-w-120 overflow-hidden rounded-lg border border-line bg-surface">
      <ProgressBar {...args} />
      <p className="p-5 text-body-sm text-fg-secondary">Refreshing the list.</p>
    </div>
  ),
};

/** `valueText` is what a screen reader says in place of a value, in the app's language. */
export const WithValueText: Story = {
  args: { label: "Loading", valueText: "Refreshing the list" },
};

/**
 * Checks both indeterminate and determinate semantics: an indeterminate bar emits no Base UI English value text, while
 * a determinate bar exposes clamped `aria-valuenow` and `aria-valuemax`.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: (args) => (
    <div className="flex max-w-120 flex-col gap-4">
      <ProgressBar {...args} />
      <ProgressBar label="Saving" valueText="Saving the changes" />
      <ProgressBar
        label="Exporting rows"
        value={3}
        max={5}
        showLabel
        displayValue="3 / 5"
        valueText="3 of 5 files exported"
      />
      <ProgressBar label="Clamped" value={150} max={100} />
    </div>
  ),
  play: async ({ canvas }) => {
    const plain = canvas.getByRole("progressbar", { name: "Loading" });
    await expect(plain).not.toHaveAttribute("aria-valuetext");
    await expect(plain).not.toHaveAttribute("aria-valuenow");

    await expect(canvas.getByRole("progressbar", { name: "Saving" })).toHaveAttribute(
      "aria-valuetext",
      "Saving the changes",
    );

    const determinate = canvas.getByRole("progressbar", { name: "Exporting rows" });
    await expect(determinate).toHaveAttribute("aria-valuenow", "3");
    await expect(determinate).toHaveAttribute("aria-valuemax", "5");
    await expect(determinate).toHaveAttribute("aria-valuetext", "3 of 5 files exported");
    await expect(canvas.getByText("3 / 5")).toBeVisible();

    const clamped = canvas.getByRole("progressbar", { name: "Clamped" });
    await expect(clamped).toHaveAttribute("aria-valuenow", "100");
  },
};
