import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

interface TypeStyle {
  className: string;
  spec: string;
  use: string;
  sample: ReactNode;
}

// Each sample is written out with its class, so that Tailwind finds every class in the source.
const STYLES: readonly TypeStyle[] = [
  {
    className: "text-title",
    spec: "28 / 700 / 1.2",
    use: "Page title",
    sample: <span className="text-title">Page title</span>,
  },
  {
    className: "text-dialog-title",
    spec: "23 / 700 / 1.5",
    use: "Dialog title",
    sample: <span className="text-dialog-title">Dialog title</span>,
  },
  {
    className: "text-section",
    spec: "18 / 700 / 1.5",
    use: "Section title",
    sample: <span className="text-section">Section title</span>,
  },
  {
    className: "text-display",
    spec: "48 / 900 / 110%",
    use: "Display figure",
    sample: <span className="text-display">128</span>,
  },
  { className: "text-h1", spec: "36 / 700 / 120%", use: "Heading 1", sample: <span className="text-h1">Heading</span> },
  { className: "text-h2", spec: "28 / 700 / 130%", use: "Heading 2", sample: <span className="text-h2">Heading</span> },
  { className: "text-h3", spec: "22 / 700 / 130%", use: "Heading 3", sample: <span className="text-h3">Heading</span> },
  { className: "text-h4", spec: "18 / 600 / 150%", use: "Heading 4", sample: <span className="text-h4">Heading</span> },
  {
    className: "text-body-lg",
    spec: "16 / – / 150%",
    use: "Large body, large menus",
    sample: <span className="text-body-lg">The quick brown fox</span>,
  },
  {
    className: "text-body",
    spec: "14 / – / 150%",
    use: "Body",
    sample: <span className="text-body">The quick brown fox</span>,
  },
  {
    className: "text-body-sm",
    spec: "13 / – / 150%",
    use: "Controls, table cells, buttons",
    sample: <span className="text-body-sm">The quick brown fox</span>,
  },
  {
    className: "text-caption",
    spec: "12 / 500 / 150%",
    use: "Captions, messages, badges",
    sample: <span className="text-caption">The quick brown fox</span>,
  },
  {
    className: "text-tiny",
    spec: "11 / – / 150%",
    use: "Table headers, pagination",
    sample: <span className="text-tiny">The quick brown fox</span>,
  },
  {
    className: "text-micro",
    spec: "10 / – / 150%",
    use: "The smallest avatar",
    sample: <span className="text-micro">The quick brown fox</span>,
  },
  {
    className: "text-button",
    spec: "14 / 600 / 100%",
    use: "Button text",
    sample: <span className="text-button">Save changes</span>,
  },
  {
    className: "text-label",
    spec: "12 / 600 / 140%",
    use: "Labels",
    sample: <span className="text-label">Field label</span>,
  },
];

const HEADER_CELL = "px-4 py-2.5 text-start text-tiny font-semibold text-fg-secondary";
const CELL = "px-4 py-3 text-caption font-normal text-fg-secondary";

const meta = {
  title: "Foundations/Typography",
  parameters: {
    docs: {
      description: {
        component: [
          "The font is **Inter** (400, 500, 600, 700); in right to left it is **Arial**, so switch the toolbar's",
          "**Direction** to see it. Both come from the variable `--fast-font-family`.",
          "\n\nEach size is one utility that also sets the line height, and for headings, buttons, labels and",
          "captions the weight. The body sizes carry no weight: add `font-normal`, `font-medium` or `font-semibold`.",
          "Put a `leading-*` after the size, or leave it out. The `Typography` component renders the type scale",
          "with a `variant` prop; the page, dialog and section titles are used as classes.",
        ].join(" "),
      },
      canvas: { sourceState: "none" },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Scale: Story = {
  render: () => (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface text-fg">
      <table className="w-full border-collapse text-start">
        <thead className="bg-muted">
          <tr>
            <th className={HEADER_CELL}>Class</th>
            <th className={HEADER_CELL}>Size / weight / line</th>
            <th className={HEADER_CELL}>Use</th>
            <th className={HEADER_CELL}>Sample</th>
          </tr>
        </thead>
        <tbody>
          {STYLES.map((style) => (
            <tr key={style.className} className="border-t border-line-subtle">
              <td className="px-4 py-3">
                <code className="text-caption">{style.className}</code>
              </td>
              <td className={CELL}>{style.spec}</td>
              <td className={CELL}>{style.use}</td>
              <td className="px-4 py-3">{style.sample}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ),
};
