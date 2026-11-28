import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Avatar, Button, CheckboxBox, Pagination, SegmentedControl, Stat, StatGroup, Tabs, Tag } from "@/design-system";

/** Every component that draws in the primary colour, so a branding shows (and is checked) on all of them. */
const BrandedComponents = () => (
  <div className="flex max-w-170 flex-col gap-5">
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary">Primary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="tertiary">Tertiary</Button>
      <Tag tone="brand">12 projects</Tag>
      <Avatar name="Jane Doe" />
      <CheckboxBox checked onCheckedChange={fn()} aria-label="Selected" />
    </div>
    <Tabs
      items={[
        { value: "overview", label: "Overview" },
        { value: "activity", label: "Activity" },
      ]}
      value="overview"
      onValueChange={fn()}
      aria-label="Project sections"
    >
      <p className="m-0 py-3 text-body-sm text-fg-secondary">The overview panel.</p>
    </Tabs>
    <SegmentedControl
      items={[
        { value: "all", label: "All" },
        { value: "active", label: "Active" },
      ]}
      value="active"
      onValueChange={fn()}
      aria-label="Filter by status"
    />
    <StatGroup aria-label="Summary" variant="strip">
      <Stat label="Open" value={24} description="Across all teams" />
      <Stat label="Done" value={128} />
    </StatGroup>
    <Pagination
      page={2}
      pageSize={20}
      totalItems={100}
      onPageChange={fn()}
      labels={{
        navigation: "Pagination",
        previous: "Previous",
        next: "Next",
        pageSize: "Rows per page",
        page: (page) => `Page ${String(page)}`,
        summary: ({ from, to, total }) => `Showing ${String(from)}–${String(to)} of ${String(total)}`,
      }}
    />
  </div>
);

// `DesignSystemProvider`'s `branding` sets a tenant's primary colour at run time. These stories pass it through
// `parameters.branding`, which Storybook's provider reads; the app passes it to its own provider.
const meta = {
  title: "Foundations/Branding",
  render: () => <BrandedComponents />,
  parameters: {
    docs: {
      description: {
        component: [
          "A tenant can have its own primary colour without a rebuild: pass `branding` to `DesignSystemProvider`.",
          "Only `primary` is required; the hover, pressed, tint and text shades are mixed from it, the text shades",
          "toward black so they stay readable on white. Text on the primary fill (`onPrimary`) is the dark text",
          "unless the tenant gives another: a deep primary needs a light one. The accessibility check runs on these",
          "stories, so a branding that loses contrast fails them.",
        ].join(" "),
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** A very light primary. The derived text shades stay readable on white; the primary fill keeps dark text. */
export const LightPrimary: Story = {
  parameters: { branding: { primary: "lightskyblue" } },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(document.documentElement).getPropertyValue("--fast-primary").trim()).toBe(
      "lightskyblue",
    );
    await expect(canvasElement).toBeInTheDocument();
  },
};

/** A deep primary takes a light `onPrimary`, so the text on the primary fill stays readable. */
export const DeepPrimary: Story = {
  tags: ["!autodocs"],
  parameters: { branding: { primary: "rebeccapurple", onPrimary: "white" } },
};

/** In the dark theme the text shades are mixed toward white, so a light primary stays readable on dark surfaces. */
export const LightPrimaryDark: Story = {
  ...LightPrimary,
  tags: ["!autodocs"],
  globals: { theme: "dark" },
};

/** A deep primary in the dark theme: its text shades are lightened enough to read on the dark surfaces. */
export const DeepPrimaryDark: Story = {
  ...DeepPrimary,
  tags: ["!autodocs"],
  globals: { theme: "dark" },
};

/** A value that is not a CSS colour leaves the branding out, and the default teal stays. */
export const InvalidColour: Story = {
  tags: ["!autodocs"],
  parameters: { branding: { primary: "teal; } body { display: none" } },
  play: async () => {
    await expect(document.getElementById("fast-tenant-branding")).toBeNull();
    await expect(document.body).toBeVisible();
  },
};
