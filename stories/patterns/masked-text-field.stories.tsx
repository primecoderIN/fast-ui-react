import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { CreditCard } from "lucide-react";
import { MaskedTextField } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Patterns/MaskedTextField",
  component: MaskedTextField,
  args: {
    label: "Card number",
    mask: "9999 9999 9999 9999",
    value: "",
    onValueChange: () => {},
    contentBefore: <CreditCard aria-hidden="true" className="size-4 text-fg-tertiary" />,
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <div className="max-w-95">
        <MaskedTextField {...args} value={value} onValueChange={setValue} />
      </div>
    );
  },
} satisfies Meta<typeof MaskedTextField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Formats digits into card-number blocks automatically. */
export const Playground: Story = {};

/** Alphanumeric pattern (e.g. a reference code) with `valueMode="unmasked"`. */
export const ReferenceCode: Story = {
  render: function Render() {
    const [raw, setRaw] = useState("AB4299");
    return (
      <div className="flex max-w-95 flex-col gap-2">
        <MaskedTextField
          label="Reference code"
          mask="aa-9999"
          value={raw}
          valueMode="unmasked"
          onValueChange={setRaw}
          hint="Two letters followed by four digits."
        />
        <code className="text-caption text-fg-secondary">unmasked: {raw}</code>
      </div>
    );
  },
};

/** Invalid state with an error message. */
export const Invalid: Story = {
  args: {
    value: "4111 22",
    errorMessage: "Enter all 16 digits of the card number",
  },
};

/** Keyboard focus ring on the masked text input. */
export const Keyboard: Story = {
  ...keyboardFocus("input"),
};

/** Verifies typing filters non-digits, inserts separators, handles backspace cleanly and fires `onComplete`. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  render: function Render() {
    const [value, setValue] = useState("");
    const [completed, setCompleted] = useState("");
    return (
      <div className="flex max-w-95 flex-col gap-2">
        <MaskedTextField
          label="Sort code"
          mask="99-99-99"
          value={value}
          onValueChange={setValue}
          onComplete={setCompleted}
        />
        <span className="text-caption text-fg-secondary">Completed: {completed || "no"}</span>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Sort code" });
    await userEvent.type(input, "12ab3456");
    await expect(input).toHaveValue("12-34-56");
    await expect(canvas.getByText("Completed: 12-34-56")).toBeVisible();

    await userEvent.keyboard("{Backspace}{Backspace}");
    await expect(input).toHaveValue("12-34");
  },
};
