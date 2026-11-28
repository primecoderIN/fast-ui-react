import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

interface Sample {
  name: string;
  note: string;
  shape: ReactNode;
}

// Every class is written out, so that Tailwind finds it in the source.
const SPACING: readonly { name: string; px: number; bar: string }[] = [
  { name: "1", px: 4, bar: "w-1" },
  { name: "2", px: 8, bar: "w-2" },
  { name: "3", px: 12, bar: "w-3" },
  { name: "4", px: 16, bar: "w-4" },
  { name: "6", px: 24, bar: "w-6" },
  { name: "8", px: 32, bar: "w-8" },
  { name: "10", px: 40, bar: "w-10" },
  { name: "12", px: 48, bar: "w-12" },
  { name: "16", px: 64, bar: "w-16" },
];

const RADIUS: readonly Sample[] = [
  {
    name: "rounded-check",
    note: "4px · checkboxes",
    shape: <div className="size-16 rounded-check border border-line-strong bg-primary-light" />,
  },
  {
    name: "rounded-sm",
    note: "6px · tooltips",
    shape: <div className="size-16 rounded-sm border border-line-strong bg-primary-light" />,
  },
  {
    name: "rounded-md",
    note: "8px · buttons, inputs",
    shape: <div className="size-16 rounded-md border border-line-strong bg-primary-light" />,
  },
  {
    name: "rounded-tile",
    note: "10px · menus, tiles",
    shape: <div className="size-16 rounded-tile border border-line-strong bg-primary-light" />,
  },
  {
    name: "rounded-lg",
    note: "12px · cards",
    shape: <div className="size-16 rounded-lg border border-line-strong bg-primary-light" />,
  },
  {
    name: "rounded-xl",
    note: "16px · dialogs, panels",
    shape: <div className="size-16 rounded-xl border border-line-strong bg-primary-light" />,
  },
  {
    name: "rounded-pill",
    note: "badges, tags",
    shape: <div className="h-8 w-20 rounded-pill border border-line-strong bg-primary-light" />,
  },
];

const SHADOWS: readonly Sample[] = [
  {
    name: "shadow-sm",
    note: "a raised segment",
    shape: <div className="h-16 w-full rounded-lg bg-surface shadow-sm" />,
  },
  {
    name: "shadow-card",
    note: "a card on the page",
    shape: <div className="h-16 w-full rounded-lg bg-surface shadow-card" />,
  },
  {
    name: "shadow-md",
    note: "menus, selects, popovers",
    shape: <div className="h-16 w-full rounded-lg bg-surface shadow-md" />,
  },
  {
    name: "shadow-lg",
    note: "notifications, drawers",
    shape: <div className="h-16 w-full rounded-lg bg-surface shadow-lg" />,
  },
  { name: "shadow-modal", note: "dialogs", shape: <div className="h-16 w-full rounded-lg bg-surface shadow-modal" /> },
  {
    name: "shadow-up",
    note: "a bar pinned to the bottom",
    shape: <div className="h-16 w-full rounded-lg bg-surface shadow-up" />,
  },
  {
    name: "shadow-primary",
    note: "the primary button",
    shape: <div className="h-16 w-full rounded-md bg-primary shadow-primary" />,
  },
  {
    name: "shadow-tile",
    note: "a floating icon tile",
    shape: <div className="h-16 w-full rounded-tile bg-surface shadow-tile" />,
  },
  {
    name: "shadow-nav",
    note: "an active navigation icon",
    shape: <div className="h-16 w-full rounded-tile bg-surface shadow-nav" />,
  },
  {
    name: "shadow-action",
    note: "an action card on hover",
    shape: <div className="h-16 w-full rounded-lg bg-primary shadow-action" />,
  },
];

const Heading = ({ children }: { children: ReactNode }) => (
  <h3 className="mb-3 text-body font-semibold text-fg">{children}</h3>
);

const meta = {
  title: "Foundations/Spacing, radius and shadows",
  parameters: {
    docs: {
      description: {
        component: [
          "Spacing is Tailwind's 4px scale: `p-2` is 8px, `gap-4` 16px, `p-6` 24px. Use the logical forms",
          "(`ps-*`, `pe-*`, `ms-*`, `me-*`) for anything at the start or the end, so it mirrors in right to left.",
          "\n\nCards rest on a border with almost no shadow; elevation grows with how far a",
          "surface floats above the page. The teal glows are mixed from the primary token, so a change of brand",
          "colour carries through.",
        ].join(" "),
      },
      canvas: { sourceState: "none" },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Scales: Story = {
  render: () => (
    <div className="flex flex-col gap-8 text-fg">
      <section>
        <Heading>Spacing</Heading>
        <ul className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-5">
          {SPACING.map(({ name, px, bar }) => (
            <li key={name} className="grid grid-cols-[48px_56px_1fr] items-center gap-3">
              <code className="text-caption">{name}</code>
              <span className="text-caption font-normal text-fg-secondary">{px}px</span>
              <span className={`h-3 rounded-sm bg-primary ${bar}`} />
            </li>
          ))}
        </ul>
      </section>
      <section>
        <Heading>Radius</Heading>
        <ul className="flex flex-wrap gap-6 rounded-lg border border-line bg-surface p-6">
          {RADIUS.map(({ name, note, shape }) => (
            <li key={name} className="flex w-28 flex-col items-center gap-2">
              {shape}
              <code className="text-caption">{name}</code>
              <span className="text-center text-caption font-normal text-fg-secondary">{note}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <Heading>Shadows</Heading>
        <ul className="grid grid-cols-2 gap-8 rounded-lg bg-canvas p-8 sm:grid-cols-5">
          {SHADOWS.map(({ name, note, shape }) => (
            <li key={name} className="flex flex-col items-center gap-3">
              {shape}
              <code className="text-caption">{name}</code>
              <span className="text-center text-caption font-normal text-fg-secondary">{note}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  ),
};
