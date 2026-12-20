import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Image, type ImageRadius } from "@/design-system";

const SAMPLE_SVG = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#007d79"/><circle cx="110" cy="70" r="28" fill="#ffd400"/><path d="M0 150 L95 95 L175 140 L240 105 L320 155 L320 180 L0 180 Z" fill="#00c5c1"/></svg>',
)}`;

const BROKEN_DATA_URI = "data:image/png;base64,invalid";

const meta = {
  title: "Components/Image",
  component: Image,
  args: {
    src: SAMPLE_SVG,
    alt: "Abstract geometric landscape",
    className: "h-40 w-64",
  },
} satisfies Meta<typeof Image>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Displays an image inside a rounded token frame with graceful fallback handling. */
export const Playground: Story = {};

/** Locks the frame to a ratio (`16 / 9`) while filling its container width. */
export const WithRatio: Story = {
  render: (args) => (
    <div className="max-w-80">
      <Image {...args} ratio={16 / 9} className={undefined} />
    </div>
  ),
};

/** When `src` is omitted or fails to load, `fallback` renders instead of a broken image icon. */
export const Fallback: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Image src={undefined} alt="Missing photo" className="size-24" />
      <Image
        src={undefined}
        alt="Acme workspace logo"
        fallback={<span className="text-body-sm font-semibold text-fg-secondary">AW</span>}
        className="size-24"
      />
    </div>
  ),
};

const RADII: readonly ImageRadius[] = ["none", "sm", "md", "lg", "pill"];

/** Corner radius options matching the design system tokens. */
export const Radii: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      {RADII.map((radius) => (
        <Image key={radius} src={SAMPLE_SVG} alt={`Radius ${radius}`} radius={radius} className="size-20" />
      ))}
    </div>
  ),
};

/** Verifies loaded images reveal cleanly and broken sources switch to the fallback with an accessible name. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: () => (
    <div className="flex items-center gap-4">
      <Image src={SAMPLE_SVG} alt="Landscape preview" className="h-24 w-40" />
      <Image src={BROKEN_DATA_URI} alt="Broken preview" fallback={<span>Unavailable</span>} className="h-24 w-40" />
    </div>
  ),
  play: async ({ canvas }) => {
    const loaded = canvas.getByRole("img", { name: "Landscape preview" });
    await waitFor(() => expect(loaded).toHaveClass("opacity-100"));

    await waitFor(async () => {
      const fallback = canvas.getByRole("img", { name: "Broken preview" });
      await expect(fallback).toHaveTextContent("Unavailable");
    });
  },
};
