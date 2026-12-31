import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import { CodeBlock } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const SAMPLE_CODE = `import { Button, DesignSystemProvider } from "@primecoderin/fast-ui-react";

export function App() {
  return (
    <DesignSystemProvider themeMode="light" direction="ltr">
      <Button variant="primary">Launch workspace</Button>
    </DesignSystemProvider>
  );
}`;

const meta = {
  title: "Patterns/CodeBlock",
  component: CodeBlock,
  args: {
    code: SAMPLE_CODE,
    language: "tsx",
    filename: "src/App.tsx",
    showLineNumbers: true,
    highlightLines: [5, 6],
    copiedDuration: 400,
  },
  decorators: [
    (Story) => (
      <div className="max-w-150">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Code viewer with header bar, line numbers, highlighted lines, word wrap and copy button. */
export const Playground: Story = {};

/** Word wrap enabled with line numbers hidden and no copy button. */
export const WrappedPlain: Story = {
  args: {
    filename: undefined,
    language: "bash",
    showLineNumbers: false,
    highlightLines: [],
    wrap: true,
    copyable: false,
    code: "npm install @primecoderin/fast-ui-react && npx @primecoderin/fast-ui-react-mcp",
  },
};

/** Keyboard focus on the scrollable code region (`dir="ltr"`). */
export const Keyboard: Story = { ...keyboardFocus("[dir='ltr']") };

/** Toggles word wrap and copies code with live confirmation. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const writeText = fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });

    const wrapBtn = canvas.getByRole("button", { name: "Toggle word wrap" });
    await expect(wrapBtn).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(wrapBtn);
    await expect(wrapBtn).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(canvas.getByRole("button", { name: "Copy code" }));
    await expect(writeText).toHaveBeenCalledWith(args.code);
    await expect(await canvas.findByRole("button", { name: "Copied" })).toBeVisible();
    await waitFor(() => expect(canvas.getByRole("button", { name: "Copy code" })).toBeVisible());
  },
};
