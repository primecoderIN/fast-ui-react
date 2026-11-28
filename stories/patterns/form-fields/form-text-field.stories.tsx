import { useEffect, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { useForm } from "react-hook-form";
import { DollarSign, Search } from "lucide-react";
import { FormTextField, type FormTextFieldProps } from "@/design-system/forms";
import { expectFieldError } from "../../field";
import { keyboardFocus } from "../../keyboard";

interface Values {
  value: string;
}

/** What a story sets: the field's own props, without the form binding the story supplies. */
type Args = Omit<FormTextFieldProps<Values>, "control" | "name"> & { error?: string };

// Every story binds the field to a react-hook-form form of its own. `error` stands in for a failed
// validation: it is set on the field as react-hook-form would set it.
const meta = {
  title: "Patterns/Form fields/FormTextField",
  component: FormTextField as ComponentType<Args>,
  render: function Render({ error, ...args }: Args) {
    const { control, setError, clearErrors } = useForm<Values>({ defaultValues: { value: "" } });
    useEffect(() => {
      if (typeof error === "string") setError("value", { message: error });
      else clearErrors("value");
    }, [error, setError, clearErrors]);
    return <FormTextField {...args} control={control} name="value" />;
  },
  args: { label: "Project name", placeholder: "e.g. Website redesign" },
  argTypes: {
    error: {
      control: "text",
      description: "Story only: a validation message, set on the field as react-hook-form sets it.",
    },
  },
  // The story binds the field to its own form.
  parameters: { controls: { exclude: ["control", "name"] } },
  decorators: [
    (Story) => (
      <div className="max-w-115">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithHint: Story = {
  args: { hint: "Shown to everyone on the team.", required: true },
};

/** The message is the input's description and an alert; the label and the box turn red. */
export const Invalid: Story = {
  args: { required: true, error: "Project name is required" },
  play: async ({ canvas, canvasElement }) => {
    await expectFieldError(
      canvasElement,
      canvas.getByRole("textbox", { name: "Project name" }),
      "Project name is required",
      {
        required: true,
      },
    );
  },
};

/**
 * `successMessage` confirms a value once the field has been left with one that passes validation: it shows in
 * green, with a check, as the input's description.
 */
export const WithSuccess: Story = {
  args: { label: "Username", placeholder: "e.g. jane.doe", successMessage: "This username is available" },
};

/** Small is 32px, medium (the default) 42px, large 46px, the size of the fields in a dialog. */
export const Sizes: Story = {
  render: function Render() {
    const { control } = useForm({ defaultValues: { small: "", medium: "", large: "" } });
    return (
      <div className="flex flex-col gap-4">
        <FormTextField control={control} name="small" label="Small" size="small" />
        <FormTextField control={control} name="medium" label="Medium" size="medium" />
        <FormTextField control={control} name="large" label="Large" size="large" />
      </div>
    );
  },
};

/** Content inside the box: a decorative icon before the text, a unit after it. */
export const WithContent: Story = {
  render: function Render() {
    const { control } = useForm({ defaultValues: { search: "", budget: "" } });
    return (
      <div className="flex flex-col gap-4">
        <FormTextField
          control={control}
          name="search"
          label="Search"
          hideLabel
          placeholder="Search projects"
          contentBefore={<Search className="size-4 text-fg-tertiary" />}
        />
        <FormTextField
          control={control}
          name="budget"
          label="Budget"
          inputMode="numeric"
          acceptInput={(value) => /^\d*$/.test(value)}
          contentBefore={<DollarSign className="size-4 text-fg-tertiary" />}
          contentAfter={<span className="text-caption text-fg-secondary">USD</span>}
        />
      </div>
    );
  },
};

/** The label in a 260px column beside the control, for a long form. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", hint: "Shown to everyone on the team." },
};

/** `passwordToggleLabels` adds a show/hide button to a password field. */
export const Password: Story = {
  args: {
    label: "Password",
    type: "password",
    placeholder: undefined,
    passwordToggleLabels: { show: "Show password", hide: "Hide password" },
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

/** The box shows the focus ring around the whole field, icons included. The label, hint and error message are tied to the input, so a screen reader reads them with it, and an error is announced when it appears. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Typed text stays in the field. A password is hidden until the toggle shows it, and the toggle's name follows. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  args: { ...Password.args },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText("Password");
    await userEvent.type(input, "s3cret");
    await expect(input).toHaveValue("s3cret");
    await expect(input).toHaveAttribute("type", "password");
    await userEvent.click(canvas.getByRole("button", { name: "Show password" }));
    await expect(input).toHaveAttribute("type", "text");
    await userEvent.click(canvas.getByRole("button", { name: "Hide password" }));
    await expect(input).toHaveAttribute("type", "password");
  },
};

/** The confirmation waits until the field is left with a value, and an empty field shows none. */
export const SuccessInteractions: Story = {
  ...WithSuccess,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Username" });
    await userEvent.type(input, "jane.doe");
    await expect(canvas.queryByText("This username is available")).not.toBeInTheDocument();
    await userEvent.tab();
    await waitFor(() => expect(input).toHaveAccessibleDescription("This username is available"));

    await userEvent.clear(input);
    await userEvent.tab();
    await waitFor(() => expect(canvas.queryByText("This username is available")).not.toBeInTheDocument());
  },
};

/** `acceptInput` filters keystrokes: the budget takes digits only, so letters never reach the field. */
export const FilteredInputInteractions: Story = {
  ...WithContent,
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const budget = canvas.getByRole("textbox", { name: "Budget" });
    await userEvent.type(budget, "12a5,0");
    await expect(budget).toHaveValue("1250");
    await expect(canvas.getByRole("textbox", { name: "Search" })).toBeInTheDocument();
  },
};
