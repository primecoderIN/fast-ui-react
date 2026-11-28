import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Stack } from "@/design-system";

const Box = ({ children }: { children: string }) => (
  <div className="rounded-md bg-primary-light px-4 py-3 text-body-sm text-primary-text">{children}</div>
);

const meta = {
  title: "Components/Stack",
  component: Stack,
  args: {
    children: (
      <>
        <Box>One</Box>
        <Box>Two</Box>
        <Box>Three</Box>
      </>
    ),
  },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A column with a 16px gap: the default. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const stack = canvasElement.firstElementChild as HTMLElement;
    await expect(getComputedStyle(stack).flexDirection).toBe("column");
    await expect(getComputedStyle(stack).rowGap).toBe("16px");
  },
};

/** `direction="row"` lays the children out along the line; in right to left it runs from the right. */
export const Row: Story = {
  args: { direction: "row", gap: 3 },
  play: async ({ canvasElement }) => {
    const stack = canvasElement.firstElementChild as HTMLElement;
    await expect(getComputedStyle(stack).flexDirection).toBe("row");
    await expect(getComputedStyle(stack).columnGap).toBe("12px");
  },
};

/** `justify="between"` pushes the first and last apart: the left and right of a toolbar. */
export const SpaceBetween: Story = {
  args: { direction: "row", justify: "between" },
  decorators: [
    (Story) => (
      <div className="w-full max-w-120">
        <Story />
      </div>
    ),
  ],
};

/** The stack under test, found by its test id (the story's own wrapper is not the stack). */
const STACK_ID = { "data-testid": "stack" };

/** A row that `wrap`s onto more lines when it runs out of room. */
export const Wrapping: Story = {
  args: { direction: "row", wrap: true, gap: 2, ...STACK_ID },
  decorators: [
    (Story) => (
      <div className="w-60">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByTestId("stack")).flexWrap).toBe("wrap");
  },
};

/** `as="ul"` makes it a list, with no bullets or indent, so its children are `<li>`s. */
export const AsList: Story = {
  args: {
    as: "ul",
    gap: 2,
    children: (
      <>
        <li>
          <Box>First</Box>
        </li>
        <li>
          <Box>Second</Box>
        </li>
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("list")).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
  },
};
