import type { Meta, StoryObj } from "@storybook/react-vite";
import { Typography, type TextStyleName, type TypographyTone } from "@/design-system";

const meta = {
  title: "Components/Typography",
  component: Typography,
  args: { children: "The quick brown fox jumps over the lazy dog", variant: "body", tone: "primary" },
} satisfies Meta<typeof Typography>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const SCALE: readonly { variant: TextStyleName; size: string }[] = [
  { variant: "display", size: "48 / 900" },
  { variant: "h1", size: "36 / 700" },
  { variant: "h2", size: "28 / 700" },
  { variant: "h3", size: "22 / 700" },
  { variant: "h4", size: "18 / 600" },
  { variant: "bodyLarge", size: "16 / 400" },
  { variant: "body", size: "14 / 400" },
  { variant: "bodySmall", size: "13 / 400" },
  { variant: "caption", size: "12 / 500" },
  { variant: "button", size: "14 / 600" },
  { variant: "label", size: "12 / 600" },
];

/** Every style of the type scale, with its size and weight. */
export const Scale: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {SCALE.map(({ variant, size }) => (
        <div key={variant} className="grid grid-cols-[120px_1fr] items-baseline gap-4">
          <Typography variant="caption" tone="secondary">
            {variant} · {size}
          </Typography>
          <Typography variant={variant} as="div">
            Section heading
          </Typography>
        </div>
      ))}
    </div>
  ),
};

const TONES: readonly TypographyTone[] = ["primary", "secondary", "disabled", "brand"];

/** `tone` picks the text colour; brand is the teal that holds 4.5:1 as text. */
export const Tones: Story = {
  // The disabled tone is for the text of an inactive control, which WCAG exempts from the contrast minimum.
  // Shown on its own here it is plain text to the accessibility check, so its contrast is not checked.
  parameters: { a11y: { config: { rules: [{ id: "color-contrast", selector: "*:not(.text-fg-disabled)" }] } } },
  render: () => (
    <div className="flex flex-col gap-2">
      {TONES.map((tone) => (
        <Typography key={tone} tone={tone}>
          {tone}: 128 items in stock
        </Typography>
      ))}
    </div>
  ),
};

/** `truncate` keeps the text on one line and ends it with an ellipsis. */
export const Truncate: Story = {
  args: {
    truncate: true,
    as: "div",
    children: "A long line of text that does not fit in the space it is given",
    className: "max-w-60",
  },
};
