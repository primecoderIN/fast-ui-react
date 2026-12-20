import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import { Download, Save, Trash2 } from "lucide-react";
import { Button, ButtonGroup, MenuItem, MenuSeparator, SplitButton } from "@/design-system";
import { keyboardFocus } from "../keyboard";
import { findOpenPopup } from "../popup";

const meta = {
  title: "Components/ButtonGroup",
  component: ButtonGroup,
  args: {
    "aria-label": "View range",
    orientation: "horizontal",
    children: null,
  },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="secondary">Day</Button>
      <Button variant="secondary">Week</Button>
      <Button variant="secondary">Month</Button>
    </ButtonGroup>
  ),
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Buttons joined along the inline axis with collapsed borders and logical start/end corners. */
export const Playground: Story = {};

/** Vertical stack of joined buttons. */
export const Vertical: Story = {
  args: { orientation: "vertical", "aria-label": "Zoom controls" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="secondary">Zoom in</Button>
      <Button variant="secondary">Reset</Button>
      <Button variant="secondary">Zoom out</Button>
    </ButtonGroup>
  ),
};

/** `SplitButton`: one primary action joined to a menu of secondary options. */
export const Split: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <SplitButton variant="primary" label="Save" icon={<Save />} menuLabel="More save options" onClick={fn()}>
        <MenuItem onClick={fn()}>Save as draft</MenuItem>
        <MenuItem onClick={fn()}>Save and publish</MenuItem>
        <MenuSeparator />
        <MenuItem tone="danger" icon={<Trash2 />} onClick={fn()}>
          Discard changes
        </MenuItem>
      </SplitButton>

      <SplitButton
        variant="secondary"
        label="Export"
        icon={<Download />}
        menuLabel="More export formats"
        onClick={fn()}
      >
        <MenuItem onClick={fn()}>Export CSV</MenuItem>
        <MenuItem onClick={fn()}>Export PDF</MenuItem>
      </SplitButton>
    </div>
  ),
};

/** Tab moves cleanly across buttons in the group with unclipped focus rings. */
export const Keyboard: Story = {
  ...keyboardFocus("button"),
};

/** Verifies `SplitButton` runs its main action independently and opens its menu of secondary actions. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render() {
    const [last, setLast] = useState("None");
    return (
      <div className="flex flex-col items-start gap-3">
        <SplitButton
          variant="primary"
          label="Save"
          menuLabel="More save options"
          onClick={() => {
            setLast("Save");
          }}
        >
          <MenuItem
            onClick={() => {
              setLast("Save as draft");
            }}
          >
            Save as draft
          </MenuItem>
          <MenuItem
            onClick={() => {
              setLast("Save and publish");
            }}
          >
            Save and publish
          </MenuItem>
        </SplitButton>
        <p className="m-0 text-body-sm text-fg-secondary">Last: {last}</p>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(canvas.getByText("Last: Save")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "More save options" }));
    const menu = await findOpenPopup("menu");
    await userEvent.click(within(menu).getByRole("menuitem", { name: "Save as draft" }));
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await expect(canvas.getByText("Last: Save as draft")).toBeVisible();
  },
};
