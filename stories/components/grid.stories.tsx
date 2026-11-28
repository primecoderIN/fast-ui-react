import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Grid } from "@/design-system";

const Cell = ({ children }: { children: string }) => (
  <div className="rounded-md bg-primary-light px-4 py-6 text-center text-body-sm text-primary-text">{children}</div>
);
const CELLS = ["One", "Two", "Three", "Four", "Five", "Six"].map((label) => <Cell key={label}>{label}</Cell>);

const meta = {
  title: "Components/Grid",
  component: Grid,
  args: { columns: 3, children: CELLS },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Three equal columns with a 16px gap. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const grid = canvasElement.firstElementChild as HTMLElement;
    await expect(getComputedStyle(grid).gridTemplateColumns.split(" ")).toHaveLength(3);
  },
};

/** The grid under test, found by its test id (the story's own wrapper is not the grid). */
const GRID_ID = { "data-testid": "grid" };

/** `minColumnWidth` fits as many columns as there is room for: no breakpoints, so cards wrap on a phone by themselves. */
export const Responsive: Story = {
  args: { columns: undefined, minColumnWidth: "10rem", ...GRID_ID },
  decorators: [
    (Story) => (
      <div className="w-130">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    // 520px of room: three 160px columns and two 16px gaps need 512px.
    await expect(getComputedStyle(canvas.getByTestId("grid")).gridTemplateColumns.split(" ")).toHaveLength(3);
  },
};

export const TwoColumns: Story = { args: { columns: 2, gap: 6 } };
