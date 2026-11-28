import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { CircleAlert, FolderKanban } from "lucide-react";
import { Button, EmptyState } from "@/design-system";

const meta = {
  title: "Patterns/EmptyState",
  component: EmptyState,
  args: {
    title: "No projects yet",
    description: "Projects you create or are added to show here.",
    icon: <FolderKanban />,
    variant: "page",
    announce: "polite",
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A page or card with nothing to show: an icon on a large disc, a title, a line and an optional action. */
export const Playground: Story = {};

/** `variant="inline"` takes a table's place: a small tile, a smaller title, one line. */
export const Inline: Story = {
  args: { variant: "inline", title: "No projects match", description: "Try another search or clear the filters." },
};

/** `action` adds a call to action, such as clearing the filters. */
export const WithAction: Story = {
  args: { action: <Button>Clear filters</Button> },
};

/** `announce="assertive"` with the error tone, for a failure: it is an alert, announced when it appears. */
export const Failure: Story = {
  args: {
    title: "The projects could not be loaded",
    description: undefined,
    tone: "error",
    icon: <CircleAlert />,
    announce: "assertive",
  },
};

/** A state is a status region (a change to its text is announced at the next pause); a failure is an alert. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: (args) => (
    <div className="flex flex-col gap-4">
      <EmptyState {...args} />
      <EmptyState title="The projects could not be loaded" tone="error" icon={<CircleAlert />} announce="assertive" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("No projects yet");
    await expect(canvas.getByRole("alert")).toHaveTextContent("The projects could not be loaded");
  },
};
