import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Container } from "@/design-system";

const meta = {
  title: "Components/Container",
  component: Container,
  parameters: { layout: "fullscreen" },
  args: {
    children: <div className="rounded-md bg-primary-light p-4 text-body-sm text-primary-text">Page content</div>,
  },
} satisfies Meta<typeof Container>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Centred, no wider than 1200px (`--fast-container-max`), with room at both edges on a narrow screen. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const container = canvasElement.firstElementChild as HTMLElement;
    await expect(getComputedStyle(container).maxWidth).toBe("1200px");
    // Room at the edges, so text never touches the screen's edge: 16px, or 24px from the `md` breakpoint.
    await expect(["16px", "24px"]).toContain(getComputedStyle(container).paddingInlineStart);
  },
};

/** `narrow` is 720px, for reading. */
export const Narrow: Story = {
  args: { size: "narrow" },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(canvasElement.firstElementChild as HTMLElement).maxWidth).toBe("720px");
  },
};

export const Wide: Story = { args: { size: "wide" } };

export const Full: Story = { args: { size: "full" } };
