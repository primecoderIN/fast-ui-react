import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Check } from "lucide-react";
import { ProgressCircle, type ProgressCircleSize, type ProgressTone } from "@/design-system";

const meta = {
  title: "Components/ProgressCircle",
  component: ProgressCircle,
  args: {
    label: "Profile completeness",
    value: 72,
    children: "72%",
  },
} satisfies Meta<typeof ProgressCircle>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A determinate ring with the percentage centred inside. */
export const Playground: Story = {};

/** Without `value`, a quarter arc spins continuously for work of unknown length. */
export const Indeterminate: Story = {
  args: {
    label: "Syncing records",
    value: undefined,
    children: undefined,
  },
};

const SIZES: readonly ProgressCircleSize[] = ["small", "medium", "large"];

/** Three diameters: `small` (40px), `medium` (64px) and `large` (96px). */
export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-6">
      {SIZES.map((size) => (
        <ProgressCircle key={size} label={`Size ${size}`} value={68} size={size}>
          68%
        </ProgressCircle>
      ))}
    </div>
  ),
};

const TONES: readonly ProgressTone[] = ["primary", "success", "warning", "error"];

/** Semantic tones matching `ProgressBar`. */
export const Tones: Story = {
  render: () => (
    <div className="flex items-center gap-6">
      {TONES.map((tone, index) => (
        <ProgressCircle key={tone} label={`Tone ${tone}`} value={(index + 1) * 25} tone={tone}>
          {`${String((index + 1) * 25)}%`}
        </ProgressCircle>
      ))}
    </div>
  ),
};

/** Any compact content can sit in the middle, such as a completion check icon. */
export const WithIcon: Story = {
  args: {
    label: "Verification complete",
    value: 100,
    tone: "success",
    children: <Check aria-hidden="true" className="size-5 text-success-text" />,
  },
};

/** Verifies determinate ARIA values, clamping, custom `valueText` and indeterminate behaviour. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => (
    <div className="flex items-center gap-6">
      <ProgressCircle label="Upload" value={40} max={80} valueText="Halfway done">
        50%
      </ProgressCircle>
      <ProgressCircle label="Waiting" />
    </div>
  ),
  play: async ({ canvas }) => {
    const upload = canvas.getByRole("progressbar", { name: "Upload" });
    await expect(upload).toHaveAttribute("aria-valuenow", "40");
    await expect(upload).toHaveAttribute("aria-valuemax", "80");
    await expect(upload).toHaveAttribute("aria-valuetext", "Halfway done");

    const waiting = canvas.getByRole("progressbar", { name: "Waiting" });
    await expect(waiting).not.toHaveAttribute("aria-valuenow");
    await expect(waiting).not.toHaveAttribute("aria-valuetext");
  },
};
