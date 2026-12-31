import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor } from "storybook/test";
import { Button, ImageLightbox, type LightboxImage } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const makeSlide = (title: string, bg: string, accent: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><rect width="100%" height="100%" fill="${bg}"/><circle cx="640" cy="120" r="88" fill="${accent}" opacity="0.22"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="34" font-weight="700">${title}</text></svg>`,
  )}`;

const IMAGES: readonly LightboxImage[] = [
  {
    src: makeSlide("System Architecture", "#101d27", "#00c5c1"),
    alt: "System architecture diagram",
    caption: "Regional failover topology",
  },
  {
    src: makeSlide("Telemetry Overview", "#142230", "#38bdf8"),
    alt: "Telemetry metrics preview",
    caption: "P99 latency across clusters",
  },
  {
    src: makeSlide("Release Pipeline", "#1d1a2f", "#a78bfa"),
    alt: "Release pipeline chart",
    caption: "Canary rollout stages",
  },
];

const meta = {
  title: "Patterns/ImageLightbox",
  component: ImageLightbox,
  args: {
    open: false,
    onOpenChange: () => {},
    images: IMAGES,
    showThumbnails: true,
    loop: true,
  },
  render: function Render(args) {
    const [open, setOpen] = useState(args.open);
    const [index, setIndex] = useState(0);
    return (
      <>
        <div className="flex flex-wrap gap-2">
          {args.images.map((image, idx) => (
            <Button
              key={image.alt}
              variant={idx === 0 ? "primary" : "secondary"}
              onClick={() => {
                setIndex(idx);
                setOpen(true);
              }}
            >
              Open slide {idx + 1}
            </Button>
          ))}
        </div>
        <ImageLightbox
          {...args}
          open={open}
          onOpenChange={setOpen}
          activeIndex={index}
          onActiveIndexChange={setIndex}
        />
      </>
    );
  },
} satisfies Meta<typeof ImageLightbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Click any trigger button to open the full-screen modal gallery. */
export const Playground: Story = {};

/** Gallery without the thumbnail strip. */
export const WithoutThumbnails: Story = {
  args: {
    showThumbnails: false,
  },
};

/** Keyboard focus on the trigger button that opens the gallery. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** Opens the lightbox, zooms in, advances to the next image, and closes with the Close button. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open slide 1" }));
    const dialog = await screen.findByRole("dialog", { name: "Image gallery" });
    await expect(dialog).toBeVisible();
    await expect(screen.getByText("1 / 3")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    await expect(screen.getByText("125%")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Next image" }));
    await expect(screen.getByText("2 / 3")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Close gallery" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
};
