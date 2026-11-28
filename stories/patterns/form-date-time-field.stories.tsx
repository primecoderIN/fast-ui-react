import { useEffect, type ComponentProps, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, screen, waitFor, within } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { FormDateTimeField } from "@/design-system/forms";
import { findOpenPopup } from "../popup";
import { readingKeys } from "../keyboard";

/** The name of a day's button, "Sunday 15 March 2026", found whole so that 5 is not 15. */
const dayOf = (day: number, month: string) => new RegExp(`^[A-Za-z]+ ${String(day)} ${month} 2026$`);

interface Values {
  value: string;
}

/** What a story sets: the field's own props, the value it starts with, and a validation message. */
type Args = Omit<ComponentProps<typeof FormDateTimeField<Values>>, "control" | "name"> & {
  initial?: string;
  error?: string;
};

// Every story binds the field to a react-hook-form form of its own, starting at `initial`, and prints the
// stored value under it. `error` stands in for a failed validation, set on the field as react-hook-form sets it.
const meta = {
  title: "Patterns/FormDateTimeField",
  component: FormDateTimeField as ComponentType<Args>,
  render: function Render({ initial = "", error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: initial } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormDateTimeField {...args} control={control} name="value" />
        <code className="text-caption text-fg-secondary">value: "{value}"</code>
      </div>
    );
  },
  args: { label: "Start date", initial: "2026-03-10" },
  argTypes: {
    initial: { control: "text", description: "Story only: the value the form starts with." },
    error: {
      control: "text",
      description: "Story only: a validation message, set on the field as react-hook-form sets it.",
    },
  },
  parameters: { controls: { exclude: ["control", "name"] } },
  decorators: [
    (Story) => (
      <div className="max-w-80 pb-110">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A field that opens a calendar: the value is the text a native date input holds ("2026-03-10"), shown in the
 * user's format. The panel offers Today, Clear (when the field is not required) and Done.
 */
export const Playground: Story = {};

/** `mode="datetime"` adds the hour and minute sliders; the value is "2026-03-10T09:30". */
export const DateAndTime: Story = {
  args: { label: "Starts at", mode: "datetime", initial: "2026-03-10T09:30" },
};

/** `mode="time"` is the sliders alone; the value is "14:05". */
export const Time: Story = {
  args: { label: "Opens at", mode: "time", initial: "14:05" },
};

/** `min` and `max` grey out the days outside them, which cannot be picked. */
export const WithBounds: Story = {
  args: { min: "2026-03-05", max: "2026-03-20", hint: "Between 5 and 20 March." },
};

/** The message is the field's description and an alert. */
export const Invalid: Story = {
  args: { required: true, initial: "", error: "Choose a start date" },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Choose a start date");
    await expect(canvas.getByRole("button", { name: /Start date/ })).toHaveAccessibleDescription(/Choose a start date/);
  },
};

/** The day button of a date in the open calendar. */
const day = (date: string) => {
  const button = document.querySelector<HTMLElement>(`[data-day="${date}"]`);
  if (!button) throw new Error(`No day ${date} in the calendar`);
  return button;
};

/**
 * The field's name is its label and its value. Opening it puts focus on the chosen day; a click picks a day,
 * the arrow keys move between days and Page Down to the next month, Enter picks, and Escape closes the
 * calendar with focus back on the field.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("button", { name: "Start date 10/03/2026" });
    await userEvent.click(field);
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    await expect(within(panel).getByRole("grid", { name: "March 2026" })).toBeVisible();
    await waitFor(() => expect(day("2026-03-10")).toHaveFocus());

    await userEvent.click(within(panel).getByRole("button", { name: dayOf(15, "March") }));
    await expect(canvas.getByText('value: "2026-03-15"')).toBeVisible();
    await expect(field).toHaveAccessibleName("Start date 15/03/2026");

    await waitFor(() => expect(day("2026-03-15")).toHaveFocus());
    await userEvent.keyboard(readingKeys().next);
    await waitFor(() => expect(day("2026-03-16")).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText('value: "2026-03-16"')).toBeVisible();
    await userEvent.keyboard("{PageDown}");
    await waitFor(() => expect(day("2026-04-16")).toHaveFocus());
    await expect(within(panel).getByRole("grid", { name: "April 2026" })).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(field).toHaveFocus();
    await expect(canvas.getByText('value: "2026-03-16"')).toBeVisible();
  },
};

/**
 * Enter on the field opens the calendar with the focus on the chosen day. The arrow keys, Home and End move
 * between days, Enter picks one, and Escape closes the calendar with the focus back on the field.
 */
export const Keyboard: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("button", { name: "Start date 10/03/2026" });
    field.focus();
    await userEvent.keyboard("{Enter}");
    await findOpenPopup("dialog", { name: "Choose date" });
    await waitFor(() => expect(day("2026-03-10")).toHaveFocus());

    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(day("2026-03-17")).toHaveFocus());
    // Tuesday the 17th: its week starts on Sunday the 15th.
    await userEvent.keyboard("{Home}");
    await waitFor(() => expect(day("2026-03-15")).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText('value: "2026-03-15"')).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(field).toHaveFocus();
    await expect(field).toHaveAccessibleName("Start date 15/03/2026");
  },
};

/**
 * The hint describes the field. A day outside `min` and `max` is marked unavailable and a click on it changes
 * nothing; Done closes.
 */
export const BoundsInteractions: Story = {
  ...WithBounds,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("button", { name: /Start date/ });
    await expect(field).toHaveAccessibleDescription("Between 5 and 20 March.");
    await userEvent.click(field);
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    const outside = within(panel).getByRole("button", { name: dayOf(4, "March") });
    await expect(outside).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(outside);
    await expect(canvas.getByText('value: "2026-03-10"')).toBeVisible();
    await userEvent.click(within(panel).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

/**
 * Moves a time slider as dragging it does. A range input's arrow keys are the browser's own and the test's
 * keyboard does not press them, so the slider's value is set and its change event sent.
 */
const slide = async (slider: HTMLElement, value: number) => {
  await fireEvent.change(slider, { target: { value: String(value) } });
};

/**
 * A time is set with the sliders, each named for what it sets; the readout and the value follow. The panel
 * opens on the hour slider, and Done closes it.
 */
export const TimeInteractions: Story = {
  ...Time,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Opens at 14:05" }));
    const panel = await findOpenPopup("dialog", { name: "Choose time" });
    const hour = within(panel).getByRole("slider", { name: "Hour" });
    const minute = within(panel).getByRole("slider", { name: "Minute" });
    await waitFor(() => expect(hour).toHaveFocus());
    await expect(hour).toHaveValue("14");
    await expect(within(panel).queryByRole("slider", { name: "Second" })).not.toBeInTheDocument();

    await slide(hour, 9);
    await slide(minute, 45);
    await expect(canvas.getByText('value: "09:45"')).toBeVisible();
    await expect(panel).toHaveTextContent("09:45");

    await userEvent.click(within(panel).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByRole("button", { name: "Opens at 09:45" })).toBeVisible();
  },
};

/**
 * With a date and time, the sliders wait until a day is picked, which takes `defaultTime`; then they set the
 * time of that day. `showSeconds` adds a seconds slider.
 */
export const DateTimeInteractions: Story = {
  tags: ["!autodocs"],
  args: {
    label: "Starts at",
    mode: "datetime",
    showSeconds: true,
    initial: "",
    defaultTime: "08:00",
    min: "2026-03-01",
    max: "2026-03-31",
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Starts at/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose date and time" });
    const hour = within(panel).getByRole("slider", { name: "Hour" });
    await expect(hour).toBeDisabled();

    await userEvent.click(within(panel).getByRole("button", { name: dayOf(12, "March") }));
    await expect(canvas.getByText('value: "2026-03-12T08:00:00"')).toBeVisible();
    await expect(hour).toBeEnabled();

    await slide(hour, 17);
    await slide(within(panel).getByRole("slider", { name: "Second" }), 30);
    await expect(canvas.getByText('value: "2026-03-12T17:00:30"')).toBeVisible();

    await userEvent.click(within(panel).getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  },
};

/** Clear empties a field that is not required, and the field then shows its placeholder. */
export const ClearInteractions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Start date/ }));
    const panel = await findOpenPopup("dialog", { name: "Choose date" });
    await userEvent.click(within(panel).getByRole("button", { name: "Clear" }));
    await expect(canvas.getByText('value: ""')).toBeVisible();
    await expect(within(panel).getByRole("button", { name: "Done" })).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(canvas.getByRole("button", { name: "Start date Select" })).toBeVisible();
  },
};
