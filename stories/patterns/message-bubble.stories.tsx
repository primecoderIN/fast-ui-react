import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button, MessageBubble } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const AVATAR_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="100%" height="100%" fill="#00977a"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="24" font-weight="700">AL</text></svg>',
)}`;

const meta = {
  title: "Patterns/MessageBubble",
  component: MessageBubble,
  args: {
    sender: "assistant",
    author: "Fast UI Assistant",
    timestamp: "10:42 AM",
    children: "I audited all 19 components for keyboard navigation, RTL layout, and WCAG AA contrast.",
  },
  decorators: [
    (Story) => (
      <div className="max-w-150">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MessageBubble>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Assistant reply bubble aligned at the start edge. */
export const Playground: Story = {};

/** Full conversation showing user, assistant, system, avatar image, streaming cursor, and footer actions. */
export const Conversation: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <MessageBubble sender="system">Session started · Model: Fast-4o</MessageBubble>
      <MessageBubble sender="user" author="Alex Lin" timestamp="10:41 AM" avatarSrc={AVATAR_SVG} avatarName="Alex Lin">
        Can you summarize the failing checks from last night&apos;s release pipeline?
      </MessageBubble>
      <MessageBubble
        sender="assistant"
        author="Fast UI Assistant"
        timestamp="10:41 AM"
        streaming
        actions={
          <Button size="small" variant="subtle">
            Copy reply
          </Button>
        }
      >
        All unit and accessibility tests passed; only the staging smoke check timed out waiting for DNS propagation.
      </MessageBubble>
    </div>
  ),
};

/** Keyboard focus on an action button rendered inside the bubble footer. */
export const Keyboard: Story = {
  args: {
    actions: (
      <Button size="small" variant="subtle">
        Copy reply
      </Button>
    ),
  },
  ...keyboardFocus("button"),
};

/** Verifies semantic `<article>` markup carries `data-sender` without invalid ARIA roles. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: {
    sender: "user",
    streaming: true,
    children: "Streaming user prompt",
  },
  play: async ({ canvasElement }) => {
    const article = canvasElement.querySelector("article");
    await expect(article).toHaveAttribute("data-sender", "user");
    await expect(article).toHaveAttribute("data-align", "end");
    await expect(article).toHaveAttribute("aria-busy", "true");
    await expect(article).not.toHaveAttribute("role");
  },
};
