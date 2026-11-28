import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import { CodeSnippet } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Components/CodeSnippet",
  component: CodeSnippet,
  args: {
    code: "npm install @primecoderin/fast-ui-react",
    language: "bash",
    labels: { copy: "Copy code", copied: "Copied" },
    copiedDuration: 400,
  },
  decorators: [
    (Story) => (
      <div className="max-w-120">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CodeSnippet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Several lines keep their line breaks; a line wider than the box scrolls it, and the box takes the focus. */
export const MultiLine: Story = {
  args: {
    language: "tsx",
    code: 'import { Button } from "@primecoderin/fast-ui-react";\n\nexport const Save = () => <Button variant="primary">Save the changes you made to this project</Button>;',
  },
};

/** Without `labels` there is no copy button. */
export const WithoutCopy: Story = { args: { labels: undefined } };

/** `variant="inline"` is a `<code>` in a sentence. */
export const Inline: Story = {
  args: { variant: "inline", code: "createTheme()", labels: undefined },
  render: (args) => (
    <p className="m-0 text-body-sm text-fg-body">
      Call <CodeSnippet {...args} /> once, at module level.
    </p>
  ),
};

/** Tab moves to the code (it scrolls with the keys), then to the copy button. */
export const Keyboard: Story = { ...keyboardFocus("pre") };

/** The button copies the code, says so, and goes back to "Copy code" after a moment. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    // The test browser has no clipboard permission, so a stand-in is put where the page looks for it.
    const writeText = fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    await userEvent.click(canvas.getByRole("button", { name: "Copy code" }));
    await expect(writeText).toHaveBeenCalledWith(args.code);
    await expect(await canvas.findByRole("button", { name: "Copied" })).toBeVisible();
    await waitFor(() => expect(canvas.getByRole("button", { name: "Copy code" })).toBeVisible());
  },
};

/**
 * On an insecure (http) page the browser has no clipboard: the button copies nothing, claims nothing and throws
 * nothing.
 */
export const WithoutClipboard: Story = {
  tags: ["!autodocs"],
  beforeEach: () => {
    // The page's own `navigator.clipboard` is shadowed for this story, then uncovered again.
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
    return () => {
      Reflect.deleteProperty(navigator, "clipboard");
    };
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Copy code" }));
    await expect(canvas.getByRole("button", { name: "Copy code" })).toBeVisible();
    await expect(canvasElement.querySelector("[role='status']")).toHaveTextContent("");
  },
};
