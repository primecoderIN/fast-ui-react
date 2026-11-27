import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { QRCode } from "@/design-system";

const meta = {
  title: "Patterns/QRCode",
  component: QRCode,
  args: { value: "https://example.com/orders/1042", "aria-label": "Link to order 1042" },
} satisfies Meta<typeof QRCode>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An image named in words, black on white whatever the theme: scanners read that most reliably. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    const code = canvas.getByRole("img", { name: "Link to order 1042" });
    await expect(code.getAttribute("width")).toBe("160");
    await expect(code.querySelector("path")?.getAttribute("d")?.length).toBeGreaterThan(100);
    await expect(code.querySelector("path")?.getAttribute("fill")).toBe("#000000");
    await expect(code.querySelector("rect")?.getAttribute("fill")).toBe("#ffffff");
  },
};

export const Large: Story = { args: { size: 240 } };

/** A higher level survives more damage and makes a denser code. */
export const ErrorCorrection: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      <QRCode {...args} level="low" aria-label="Low" />
      <QRCode {...args} level="high" aria-label="High" />
    </div>
  ),
  play: async ({ canvas }) => {
    const modules = (name: string) => Number(canvas.getByRole("img", { name }).getAttribute("viewBox")?.split(" ")[2]);
    await expect(modules("High")).toBeGreaterThan(modules("Low"));
  },
};

/** Colours are the app's, but keep dark on light. */
export const Coloured: Story = { args: { foreground: "#0f3d3b", background: "#e9fbfa" } };

/**
 * A value longer than a code can hold (about 2,300 characters of text at the default level) draws nothing: the app
 * shows the address as text instead, or a shorter link to it.
 */
export const TooLong: Story = {
  args: { value: `https://example.com/?q=${"a".repeat(4000)}` },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("img")).not.toBeInTheDocument();
  },
};

/** Nothing true can be drawn for an empty value. */
export const Empty: Story = {
  args: { value: "" },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("img")).not.toBeInTheDocument();
  },
};
