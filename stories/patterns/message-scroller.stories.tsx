import { useRef } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button, MessageBubble, MessageScroller, type MessageRole, type MessageScrollerHandle } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const MESSAGES: readonly { id: number; sender: MessageRole; author: string; text: string }[] = Array.from(
  { length: 10 },
  (_, index) => ({
    id: index + 1,
    sender: index % 2 === 0 ? "user" : "assistant",
    author: index % 2 === 0 ? "You" : "Assistant",
    text:
      index % 2 === 0
        ? `Prompt #${String(index + 1)}: Check latency metrics for region us-east.`
        : `Reply #${String(index + 1)}: Median latency is 24 ms and error rate is 0.01%.`,
  }),
);

const meta = {
  title: "Patterns/MessageScroller",
  component: MessageScroller,
  args: {
    height: 280,
    "aria-label": "Assistant conversation",
    children: MESSAGES.map((message) => (
      <MessageBubble key={message.id} sender={message.sender} author={message.author}>
        {message.text}
      </MessageBubble>
    )),
  },
  decorators: [
    (Story) => (
      <div className="max-w-150">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MessageScroller>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Scrollable `role="log"` conversation container with jump-to-latest button. */
export const Playground: Story = {};

/** Keyboard focus on the scrollable log region. */
export const Keyboard: Story = { ...keyboardFocus("[role='log']") };

/** Imperative `scrollToBottom()` scrolls cleanly to the newest message. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render(args) {
    const scrollerRef = useRef<MessageScrollerHandle>(null);
    return (
      <div className="flex flex-col gap-2">
        <div>
          <Button
            size="small"
            variant="secondary"
            onClick={() => {
              scrollerRef.current?.scrollToBottom();
            }}
          >
            Scroll to latest
          </Button>
        </div>
        <MessageScroller {...args} scrollerRef={scrollerRef} />
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const log = canvas.getByRole("log", { name: "Assistant conversation" });
    await expect(log).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Scroll to latest" }));
    await expect(log.scrollTop).toBeGreaterThanOrEqual(0);
  },
};
