import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Paperclip } from "lucide-react";
import { Button, PromptInput, Tag } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Patterns/PromptInput",
  component: PromptInput,
  args: {
    placeholder: "Ask anything about your workspace...",
    onSubmit: fn(),
    onStop: fn(),
  },
  decorators: [
    (Story) => (
      <div className="max-w-150">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PromptInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Auto-growing prompt composer with Enter-to-submit and Shift+Enter newline. */
export const Playground: Story = {};

/** Header attachment chips, leading footer toolbar, and streaming Stop button. */
export const WithSlotsAndStreaming: Story = {
  args: {
    streaming: true,
    defaultValue: "Summarizing Q4 deployment notes...",
    header: (
      <>
        <Tag size="small" tone="brand">
          release-notes.md
        </Tag>
        <Tag size="small" tone="neutral">
          metrics.csv
        </Tag>
      </>
    ),
    footer: (
      <Button size="small" variant="subtle" icon={<Paperclip />} aria-label="Attach file">
        Attach
      </Button>
    ),
  },
};

/** Disabled state. */
export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: "Prompt composer disabled",
  },
};

/** Keyboard focus on the prompt textarea. */
export const Keyboard: Story = { ...keyboardFocus("textarea") };

/** Submits on Enter, clears automatically, and switches to Stop while streaming. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render() {
    const [submitted, setSubmitted] = useState<string[]>([]);
    const [streaming, setStreaming] = useState(false);
    return (
      <div className="flex flex-col gap-2">
        <PromptInput
          placeholder="Type a prompt..."
          streaming={streaming}
          onSubmit={(text) => {
            setSubmitted((prev) => [...prev, text]);
          }}
          onStop={() => {
            setStreaming(false);
          }}
        />
        <div className="flex items-center gap-2 text-caption text-fg-secondary">
          <span>Sent: {submitted.join(", ") || "none"}</span>
          <Button
            size="small"
            variant="subtle"
            onClick={() => {
              setStreaming((prev) => !prev);
            }}
          >
            {streaming ? "End stream" : "Start stream"}
          </Button>
        </div>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const textarea = canvas.getByRole("textbox", { name: "Message prompt" });
    await userEvent.type(textarea, "Audit bundle size{Enter}");
    await expect(canvas.getByText("Sent: Audit bundle size")).toBeVisible();
    await expect(textarea).toHaveValue("");

    await userEvent.click(canvas.getByRole("button", { name: "Start stream" }));
    const stopButton = canvas.getByRole("button", { name: "Stop generating" });
    await userEvent.click(stopButton);
    await expect(canvas.getByRole("button", { name: "Send prompt" })).toBeVisible();
  },
};
