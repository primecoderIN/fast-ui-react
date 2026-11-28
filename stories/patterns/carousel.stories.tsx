import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import { Carousel } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const COLOURS = ["bg-primary-light", "bg-info-tint", "bg-success-tint", "bg-warning-tint"];
const slide = (index: number) => (
  <div
    className={`mx-1 flex h-32 items-center justify-center rounded-md text-body font-semibold text-fg ${COLOURS[index] ?? ""}`}
  >
    Slide {index + 1}
  </div>
);

const meta = {
  title: "Patterns/Carousel",
  component: Carousel,
  args: {
    "aria-label": "Featured",
    onIndexChange: fn(),
    labels: {
      previous: "Previous slide",
      next: "Next slide",
      slide: (index: number, total: number) => `${String(index)} of ${String(total)}`,
      goToSlide: (index: number) => `Go to slide ${String(index)}`,
    },
    children: [0, 1, 2, 3].map((index) => <div key={index}>{slide(index)}</div>),
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A region of slides, each named "1 of 4"; the buttons and dots below go from one to the next. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("region", { name: "Featured" })).toBeVisible();
    await expect(canvas.getAllByRole("group")).toHaveLength(4);
    await expect(canvas.getByRole("group", { name: "2 of 4" })).toBeInTheDocument();
    // At an end the button is `aria-disabled`, not `disabled`, so a focus on it is not lost.
    await expect(canvas.getByRole("button", { name: "Previous slide" })).toHaveAttribute("aria-disabled", "true");
    await expect(canvas.getByRole("button", { name: "Go to slide 1" })).toHaveAttribute("aria-current", "true");
  },
};

/** Two slides at a time; the dots are one for each place it can stop. */
export const TwoAtATime: Story = {
  args: { slidesPerView: 2 },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("button", { name: /^Go to slide/ })).toHaveLength(3);
  },
};

export const WithoutIndicators: Story = { args: { hideIndicators: true } };

/** Tab moves to the slides, which scroll with the arrow keys, and then to the buttons. */
export const Keyboard: Story = { ...keyboardFocus('[tabindex="0"]') };

/** The buttons and the dots move the slides, which snap into place; the dot of the slide in view is current. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Next slide" }));
    await waitFor(
      () => expect(canvas.getByRole("button", { name: "Go to slide 2" })).toHaveAttribute("aria-current", "true"),
      { timeout: 4000 },
    );
    await waitFor(() => expect(args.onIndexChange).toHaveBeenLastCalledWith(1));
    await userEvent.click(canvas.getByRole("button", { name: "Go to slide 4" }));
    await waitFor(
      () => expect(canvas.getByRole("button", { name: "Next slide" })).toHaveAttribute("aria-disabled", "true"),
      { timeout: 4000 },
    );
    await userEvent.click(canvas.getByRole("button", { name: "Previous slide" }));
    await waitFor(
      () => expect(canvas.getByRole("button", { name: "Go to slide 3" })).toHaveAttribute("aria-current", "true"),
      { timeout: 4000 },
    );
  },
};

/**
 * Enter on Next goes on until the last slide, where Next turns `aria-disabled` and keeps the focus instead of
 * dropping it to the page; Enter there does nothing.
 */
export const EndInteractions: Story = {
  tags: ["!autodocs"],
  args: { slidesPerView: 3 },
  play: async ({ canvas, userEvent, args }) => {
    const next = canvas.getByRole("button", { name: "Next slide" });
    next.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(next).toHaveAttribute("aria-disabled", "true"), { timeout: 4000 });
    await expect(next).toHaveFocus();
    await waitFor(() => expect(args.onIndexChange).toHaveBeenLastCalledWith(1));
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("button", { name: "Go to slide 2" })).toHaveAttribute("aria-current", "true");
  },
};
