import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { useForm, useWatch } from "react-hook-form";
import { Building2 } from "lucide-react";
import { type TreeSelectOption } from "@/design-system";
import { FormTreeSelectField, type FormTreeSelectFieldProps } from "@/design-system/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";
import { findOpenPopup } from "../../popup";

interface Values {
  value: string | null;
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormTreeSelectFieldProps<Values>, "control" | "name"> & { error?: string };

const ORGANIZATIONS: readonly TreeSelectOption[] = [
  { id: "1", label: "Acme Inc" },
  { id: "11", label: "Acme North", parentId: "1" },
  { id: "12", label: "Acme South", parentId: "1" },
  { id: "2", label: "Globex" },
  { id: "21", label: "Globex Labs", parentId: "2" },
  { id: "3", label: "Initech" },
];

// Every story binds the field to a react-hook-form form of its own and prints the stored value under it.
// `error` stands in for a failed validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormTreeSelectField",
  component: FormTreeSelectField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: null } });
    const value = useWatch({ control, name: "value" });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return (
      <div className="flex flex-col gap-3">
        <FormTreeSelectField {...args} control={control} name="value" />
        <code className="text-caption text-fg-secondary">value: {JSON.stringify(value)}</code>
      </div>
    );
  },
  args: {
    label: "Organization",
    options: ORGANIZATIONS,
    placeholder: "Choose an organization",
    noMatchesLabel: "No organization matches",
    contentBefore: <Building2 className="size-4 text-fg-tertiary" />,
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
      <div className="max-w-115 pb-70">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Bound to a numeric field: the chosen option's `id`, or null while nothing is chosen. */
export const Playground: Story = {};

/** The message is the input's description and an alert. */
export const Invalid: Story = {
  args: { required: true, error: "Choose an organization" },
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole("combobox", { name: "Organization" });
    await expectFieldError(canvasElement, input, "Choose an organization", { required: true });
  },
};

export const Horizontal: Story = {
  args: { orientation: "horizontal" },
};

/** Typing filters the list. The arrow keys move through it, Enter chooses the highlighted option and Escape closes the list. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/**
 * Typing filters the list, the arrow keys move through it, and Enter chooses the highlighted option: the
 * input shows its label and the field stores its id.
 */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("combobox", { name: "Organization" });
    await expect(canvas.getByText("value: null")).toBeVisible();
    await userEvent.type(input, "glob");
    const listbox = await findOpenPopup("listbox");
    await expect(listbox).toHaveAccessibleName("Organization");
    const list = within(listbox);
    await expect(list.getAllByRole("option")).toHaveLength(2);
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await expect(input).toHaveValue("Globex Labs");
    await expect(canvas.getByText('value: "21"')).toBeVisible();
  },
};
