import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Button, Spinner } from "@/design-system";

const meta = {
  title: "Components/Spinner",
  component: Spinner,
  args: { size: "medium", label: "Loading results", inherit: false },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

/** With a `label` the spinner is a status region that announces what is loading. */
export const Playground: Story = {};

/**
 * With a label the spinner is a status region holding the label as visually hidden text; the ring itself is
 * hidden. Without one it is hidden altogether.
 */
export const Announcement: Story = {
  tags: ["!autodocs"],
  render: (args) => (
    <div className="flex items-center gap-4">
      <Spinner {...args} />
      <Spinner size="tiny" />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const status = canvas.getByRole("status");
    await waitFor(() => expect(status).toHaveTextContent("Loading results"));
    await expect(status.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    await expect(canvasElement.querySelectorAll("svg[aria-hidden='true']")).toHaveLength(2);
    await expect(canvas.getAllByRole("status")).toHaveLength(1);
  },
};

/** Tiny (14px) sits inside a button, medium (20px) stands alone, large (32px) fills an empty area. */
export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Spinner size="tiny" />
      <Spinner size="medium" />
      <Spinner size="large" />
    </div>
  ),
};

/** `inherit` draws in the colour of the surrounding text instead of teal on a grey ring. */
export const Inherit: Story = {
  render: () => (
    <span className="inline-flex items-center gap-2 text-body-sm text-error-text">
      <Spinner size="tiny" inherit />
      Retrying the connection
    </span>
  ),
};

/**
 * The status region goes on the page empty and the label goes into it a moment later: a change screen readers
 * report, where a region that arrives with its text is often missed.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render(args) {
    const [isLoading, setIsLoading] = useState(false);
    return (
      <div className="flex items-center gap-3">
        <Button
          onClick={() => {
            setIsLoading(true);
          }}
        >
          Load results
        </Button>
        {isLoading ? <Spinner {...args} /> : null}
      </div>
    );
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    // The text the region holds when it first appears, read as soon as it is inserted.
    let textOnArrival: string | null = null;
    const observer = new MutationObserver(() => {
      const region = canvasElement.querySelector("[role='status']");
      if (region && textOnArrival === null) textOnArrival = region.textContent;
    });
    observer.observe(canvasElement, { childList: true, subtree: true, characterData: true });
    await userEvent.click(canvas.getByRole("button", { name: "Load results" }));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Loading results"));
    observer.disconnect();
    await expect(textOnArrival).toBe("");
  },
};
