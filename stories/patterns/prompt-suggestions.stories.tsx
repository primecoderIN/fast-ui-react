import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Code2, FileSearch, ShieldCheck, Zap } from "lucide-react";
import { PromptSuggestions, type PromptSuggestion } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const ITEMS: readonly PromptSuggestion[] = [
  {
    id: "audit",
    label: "Audit accessibility",
    description: "Check contrast, roles and keyboard navigation",
    prompt: "Run a WCAG AA audit across all form controls",
    icon: <ShieldCheck />,
  },
  {
    id: "perf",
    label: "Trim bundle size",
    description: "Spot heavy imports and dead exports",
    icon: <Zap />,
  },
  {
    id: "code",
    label: "Generate stories",
    description: "Add Playground, Keyboard and Interactions tests",
    icon: <Code2 />,
  },
  {
    id: "search",
    label: "Summarize changelog",
    description: "Group commits into user-facing highlights",
    icon: <FileSearch />,
    disabled: true,
  },
];

const meta = {
  title: "Patterns/PromptSuggestions",
  component: PromptSuggestions,
  args: {
    items: ITEMS,
    variant: "pills",
    "aria-label": "Starter prompts",
    onSelect: () => {},
  },
  decorators: [
    (Story) => (
      <div className="max-w-150">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PromptSuggestions>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Compact pill strip for follow-up suggestions. */
export const Playground: Story = {};

/** Two-column card grid displaying descriptions for chat empty states. */
export const Cards: Story = {
  args: {
    variant: "cards",
  },
};

/** Keyboard focus on the first suggestion button. */
export const Keyboard: Story = { ...keyboardFocus("button") };

/** Clicking a suggestion resolves its full `prompt` payload. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render(args) {
    const [selected, setSelected] = useState("none");
    return (
      <div className="flex flex-col gap-2">
        <PromptSuggestions
          {...args}
          onSelect={(_, prompt) => {
            setSelected(prompt);
          }}
        />
        <span className="text-caption text-fg-secondary">Selected: {selected}</span>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Audit accessibility/ }));
    await expect(canvas.getByText("Selected: Run a WCAG AA audit across all form controls")).toBeVisible();
  },
};
