import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor, within } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { Users } from "lucide-react";
import { FormSelectField, type FormSelectFieldProps } from "@/design-system/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

interface Values {
  value: string;
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormSelectFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own and prints the stored value under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormSelectField",
  component: FormSelectField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: "" } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormSelectField {...args} control={control} name="value" />
        <code className="text-caption text-fg-secondary">value: "{value}"</code>
      </div>
    );
  },
  args: {
    label: "Priority",
    placeholder: "Choose a priority",
    options: [
      { value: "low", label: "Low" },
      { value: "medium", label: "Medium" },
      { value: "high", label: "High" },
      { value: "urgent", label: "Urgent", disabled: true },
    ],
  },
  argTypes: {
    error: {
      control: "text",
      description: "Story only: a validation message, set on the field as react-hook-form sets it.",
    },
  },
  parameters: { controls: { exclude: ["control", "name"] } },
  decorators: [
    (Story) => (
      <div className="max-w-115 pb-50">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The field value is the chosen option's `value` string; an empty string shows the placeholder. */
export const Playground: Story = {};

/** The message is the select's description and an alert. */
export const Invalid: Story = {
  args: { required: true, error: "Choose a priority" },
  play: async ({ canvas, canvasElement }) => {
    const select = canvas.getByRole("combobox", { name: "Priority" });
    await expectFieldError(canvasElement, select, "Choose a priority", { required: true });
  },
};

/** `contentBefore`: a decorative icon at the start of the box. */
export const WithIcon: Story = {
  args: {
    label: "Team",
    placeholder: "Choose a team",
    contentBefore: <Users className="size-4 text-fg-tertiary" />,
    options: [
      { value: "design", label: "Design" },
      { value: "engineering", label: "Engineering" },
    ],
  },
};

export const Horizontal: Story = {
  args: { orientation: "horizontal" },
};

export const Disabled: Story = {
  args: { disabled: true },
};

/** Enter, Space or the arrow keys open the list. The arrow keys move through the options, typing jumps to a matching one, Enter chooses, and Escape closes the list without changing the value. */
export const Keyboard: Story = {
  ...keyboardFocus('[role="combobox"]'),
};

/**
 * A click opens the list, a disabled option is marked, and choosing one shows its label and stores its
 * value. Escape closes the list without changing the value. From the keyboard, the down arrow opens the
 * list, typing jumps to a matching option and Enter chooses it.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const select = canvas.getByRole("combobox", { name: "Priority" });
    await expect(canvas.getByText('value: ""')).toBeVisible();
    await userEvent.click(select);
    const listbox = await findOpenPopup("listbox");
    await expect(listbox).toHaveAccessibleName("Priority");
    const list = within(listbox);
    await expect(list.getByRole("option", { name: "Urgent" })).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(list.getByRole("option", { name: "High" }));
    await expect(select).toHaveTextContent("High");
    await expect(canvas.getByText('value: "high"')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());

    // Escape is the list's key: it is pressed once the open list has the focus, as a person would.
    await userEvent.click(select);
    const reopened = await findOpenPopup("listbox");
    await waitFor(() => expect(reopened.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    await expect(select).toHaveTextContent("High");

    await waitFor(() => expect(select).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    const fromKeyboard = await findOpenPopup("listbox");
    await waitFor(() => expect(fromKeyboard.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard("m");
    await waitFor(() =>
      expect(within(fromKeyboard).getByRole("option", { name: "Medium" })).toHaveAttribute("data-highlighted"),
    );
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText('value: "medium"')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  },
};
