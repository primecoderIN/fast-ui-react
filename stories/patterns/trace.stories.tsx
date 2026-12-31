import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Trace, type TraceStep } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const STEPS: readonly TraceStep[] = [
  {
    id: "s1",
    title: "Read repository package manifest",
    status: "success",
    duration: "42 ms",
    detail: "Detected React 19, Base UI, and Tailwind CSS 4 tokens.",
  },
  {
    id: "s2",
    title: "Query MCP component catalog",
    status: "success",
    duration: "118 ms",
    detail: "Loaded 182 exported components and 161 design tokens.",
  },
  {
    id: "s3",
    title: "Run accessibility verification",
    status: "running",
    detail: "Checking light, dark and RTL states in Chromium.",
  },
  {
    id: "s4",
    title: "Publish release summary",
    status: "pending",
  },
];

const meta = {
  title: "Patterns/Trace",
  component: Trace,
  args: {
    title: "Reasoning & tool calls",
    steps: STEPS,
    defaultExpanded: true,
  },
  decorators: [
    (Story) => (
      <div className="max-w-140">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Trace>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Expanded reasoning trace with success, running and pending steps. */
export const Playground: Story = {};

/** Collapsed by default, with an error step inside. */
export const WithErrorCollapsed: Story = {
  args: {
    title: "Failed deployment trace",
    defaultExpanded: false,
    steps: [
      { id: "e1", title: "Compile library bundle", status: "success", duration: "1.8 s" },
      {
        id: "e2",
        title: "Verify lockfile integrity",
        status: "error",
        duration: "90 ms",
        detail: "Missing peer version.",
      },
    ],
  },
};

/** Keyboard focus on the collapsible header button. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** Clicking the header collapses and expands the step list cleanly. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole("button", { name: /Reasoning & tool calls/ });
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText("Query MCP component catalog")).toBeVisible();

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByText("Query MCP component catalog")).toBeNull();

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  },
};
