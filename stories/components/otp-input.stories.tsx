import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { OtpInput } from "@/design-system";
import { keyboardFocus } from "../keyboard";

const meta = {
  title: "Components/OtpInput",
  component: OtpInput,
  args: {
    value: "",
    onValueChange: fn(),
    label: "Verification code",
    getDigitLabel: (position: number, total: number) => `Digit ${position} of ${total}`,
  },
  // Controlled: the story keeps the value.
  render: function Render({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState(initial);
    return (
      <OtpInput
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          onValueChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof OtpInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One digit per box, for a code sent to the user. Moves on as they type; a pasted code fills every box. */
export const Playground: Story = {};

/** Empty, filled, rejected (`invalid`), read only while a check is under way, and disabled. */
export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <OtpInput value="" onValueChange={fn()} label="Empty" getDigitLabel={(p, t) => `Empty ${p}/${t}`} />
      <OtpInput value="4821" onValueChange={fn()} label="Partly filled" getDigitLabel={(p, t) => `Partly ${p}/${t}`} />
      <OtpInput
        value="482193"
        invalid
        onValueChange={fn()}
        label="Rejected"
        getDigitLabel={(p, t) => `Rejected ${p}/${t}`}
      />
      <OtpInput
        value="482193"
        readOnly
        onValueChange={fn()}
        label="Read only"
        getDigitLabel={(p, t) => `Read only ${p}/${t}`}
      />
      <OtpInput
        value="482193"
        disabled
        onValueChange={fn()}
        label="Disabled"
        getDigitLabel={(p, t) => `Disabled ${p}/${t}`}
      />
    </div>
  ),
};

/** A shorter code: `length` sets the number of boxes. */
export const FourDigits: Story = {
  args: { length: 4 },
};

/**
 * Tab moves to the first box, and on to the next box and out of the input. Typing a digit moves on, Backspace in
 * an empty box clears the one before and moves to it, and the left and right arrow keys move between boxes, left to
 * right in every language.
 */
export const Keyboard: Story = { ...keyboardFocus("input") };

/** Typing fills the boxes in turn, Backspace steps back, a paste fills them all, and anything but a digit is ignored. */
export const Interactions: Story = {
  tags: ["!autodocs"],
  play: async ({ canvas, userEvent, args }) => {
    const group = canvas.getByRole("group", { name: "Verification code" });
    await expect(group).toBeVisible();

    const first = canvas.getByRole("textbox", { name: "Digit 1 of 6" });
    await userEvent.click(first);
    await userEvent.keyboard("12a3");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("123");
    await expect(canvas.getByRole("textbox", { name: "Digit 4 of 6" })).toHaveFocus();

    // Backspace on the empty fourth box clears the third and moves to it.
    await userEvent.keyboard("{Backspace}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("12");
    await expect(canvas.getByRole("textbox", { name: "Digit 3 of 6" })).toHaveFocus();

    // The arrow keys move between boxes.
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("textbox", { name: "Digit 2 of 6" })).toHaveFocus();

    // A pasted code replaces what is there, wherever the paste lands, and ignores what is not a digit.
    await userEvent.click(first);
    await userEvent.paste("98-76-54");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("987654");
    await expect(canvas.getByRole("textbox", { name: "Digit 6 of 6" })).toHaveValue("4");
  },
};

/** A paste starting in a later box adds to the digits before it; copy takes the whole code and cut empties the boxes. */
export const Clipboard: Story = {
  tags: ["!autodocs"],
  args: { value: "12" },
  play: async ({ canvas, userEvent, args }) => {
    // Pasting into the third box continues the code from there.
    await userEvent.click(canvas.getByRole("textbox", { name: "Digit 3 of 6" }));
    await userEvent.paste("345");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("12345");

    // Copying from any box puts the whole code on the clipboard. The events carry their own clipboard,
    // because a test browser has none to read.
    const second = canvas.getByRole("textbox", { name: "Digit 2 of 6" });
    await userEvent.click(second);
    const copied = new DataTransfer();
    second.dispatchEvent(new ClipboardEvent("copy", { clipboardData: copied, bubbles: true, cancelable: true }));
    await expect(copied.getData("text/plain")).toBe("12345");

    // Cutting does the same and empties the boxes, with the cursor back in the first.
    const cut = new DataTransfer();
    second.dispatchEvent(new ClipboardEvent("cut", { clipboardData: cut, bubbles: true, cancelable: true }));
    await expect(cut.getData("text/plain")).toBe("12345");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("");
    await expect(canvas.getByRole("textbox", { name: "Digit 1 of 6" })).toHaveFocus();

    // What was cut can be pasted back.
    await userEvent.paste(cut);
    await expect(args.onValueChange).toHaveBeenLastCalledWith("12345");
  },
};

/** A read only code cannot be pasted over, and a disabled one takes no clipboard at all. */
export const ReadOnlyIgnoresPaste: Story = {
  tags: ["!autodocs"],
  args: { value: "482193", readOnly: true },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("textbox", { name: "Digit 1 of 6" }));
    await userEvent.paste("111111");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await expect(canvas.getByRole("textbox", { name: "Digit 1 of 6" })).toHaveValue("4");
  },
};

/** A read only code cannot be typed over or deleted: Backspace, in a box with a digit or in the empty box after them, changes nothing. The arrow keys still move. */
export const ReadOnlyKeyboard: Story = {
  tags: ["!autodocs"],
  args: { value: "4821", readOnly: true },
  play: async ({ canvas, userEvent, args }) => {
    const fifth = canvas.getByRole("textbox", { name: "Digit 5 of 6" });
    await userEvent.click(fifth);
    await userEvent.keyboard("{Backspace}");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await expect(fifth).toHaveFocus();

    await userEvent.keyboard("{ArrowLeft}");
    const fourth = canvas.getByRole("textbox", { name: "Digit 4 of 6" });
    await expect(fourth).toHaveFocus();
    await userEvent.keyboard("{Backspace}7");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await expect(fourth).toHaveValue("1");
  },
};
