import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { PasswordField } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Patterns/PasswordField",
  component: PasswordField,
  args: {
    label: "New password",
    value: "",
    onValueChange: () => {},
    placeholder: "Create a strong password",
    hint: "Use at least 8 characters with an uppercase letter, number and symbol.",
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <div className="max-w-95">
        <PasswordField {...args} value={value} onValueChange={setValue} />
      </div>
    );
  },
} satisfies Meta<typeof PasswordField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Live strength meter, policy checklist, and reveal button. */
export const Playground: Story = {};

/** Strong password satisfying all four rules. */
export const StrongPassword: Story = {
  args: {
    value: "FastUI#2026",
    successMessage: "Strong password",
  },
};

/** Invalid state with an error message. */
export const Invalid: Story = {
  args: {
    value: "weak",
    errorMessage: "Password does not meet security requirements",
  },
};

/** Compact sign-in password input without the meter or checklist. */
export const CompactSignIn: Story = {
  args: {
    label: "Password",
    autoComplete: "current-password",
    showStrength: false,
    showRules: false,
    hint: undefined,
  },
};

/** Keyboard focus ring on the password input. */
export const Keyboard: Story = { ...keyboardFocus("input") };

/** Typing updates the strength meter and checklist; clicking reveal switches input type. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText("New password");
    await expect(input).toHaveAttribute("type", "password");

    await userEvent.type(input, "FastUI#2026");
    await expect(canvas.getByText("Strong")).toBeVisible();

    const toggle = canvas.getByRole("button", { name: "Show password" });
    await userEvent.click(toggle);
    await expect(input).toHaveAttribute("type", "text");
    await expect(canvas.getByRole("button", { name: "Hide password" })).toHaveAttribute("aria-pressed", "true");
  },
};
