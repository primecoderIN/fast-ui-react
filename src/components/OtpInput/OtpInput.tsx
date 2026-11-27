"use client";

import { useEffect, useRef, type ChangeEvent, type ClipboardEvent, type KeyboardEvent } from "react";
import { cn } from "../../utils/cn";

const NON_DIGITS = /\D/g;

/** The keys the input handles itself, by their `KeyboardEvent.key` names. */
const KEY = { backspace: "Backspace", arrowLeft: "ArrowLeft", arrowRight: "ArrowRight" } as const;

/** The clipboard format that holds plain text. */
const CLIPBOARD_TEXT = "text/plain";

const DEFAULT_LENGTH = 6;

export interface OtpInputProps {
  /** The digits typed so far, as text: "" up to a full code. Never holds a gap, so "12" is the first two boxes. */
  value: string;
  /** Called with the new digits as the person types, deletes, pastes or cuts. */
  onValueChange: (value: string) => void;
  /** How many boxes; the code's length. */
  length?: number | undefined;
  /** Names the whole code for assistive technology, such as "Verification code". */
  label: string;
  /** Names one box (`position` counts from 1), such as "Digit 3 of 6". */
  getDigitLabel: (position: number, total: number) => string;
  /** Marks every box as holding a rejected code. Say why in text next to the input and point `aria-describedby` at it. */
  invalid?: boolean | undefined;
  /** Dims the boxes and takes them out of the tab order. */
  disabled?: boolean | undefined;
  /** The code cannot be edited (typing, Backspace, paste and cut do nothing), but is still shown and read (a check is under way). */
  readOnly?: boolean | undefined;
  /** Puts the cursor in the first box when the input appears. */
  autoFocus?: boolean | undefined;
  /** The ids of the text that describes the code, such as why it was rejected; given to every box. */
  "aria-describedby"?: string | undefined;
  /** Classes for the row of boxes, merged last. */
  className?: string | undefined;
}

/**
 * A code entered one digit per box, for the codes emailed to a user. Typing moves on to the next box,
 * Backspace on an empty box steps back, the arrow keys move between boxes. A pasted code (Ctrl/Cmd+V, the
 * context menu, a long press on a phone) or one the browser fills in from a message fills all the boxes at
 * once, wherever it lands, with anything that is not a digit left out. Copy and cut take the whole code, not
 * one box of it. The boxes read left to right in every language, as the digits of a number do.
 */
export const OtpInput = ({
  value,
  onValueChange,
  length = DEFAULT_LENGTH,
  label,
  getDigitLabel,
  invalid = false,
  disabled = false,
  readOnly = false,
  autoFocus = false,
  "aria-describedby": describedBy,
  className,
}: OtpInputProps) => {
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  const focusBox = (index: number): void => {
    const box = boxes.current[index];
    box?.focus();
    box?.select();
  };

  // Syncs the DOM's focus with the props: on appearing, and again when a disabled input is enabled.
  useEffect(() => {
    if (autoFocus && !disabled) boxes.current[0]?.focus();
  }, [autoFocus, disabled]);

  /**
   * Writes `digits` from box `index`, over what is there, and moves on past them. A box beyond the end of the
   * code writes at its end, so there is never a gap.
   */
  const writeDigits = (index: number, digits: string): void => {
    const start = Math.min(index, value.length);
    onValueChange((value.slice(0, start) + digits + value.slice(start + digits.length)).slice(0, length));
    focusBox(Math.min(start + digits.length, length - 1));
  };

  const removeDigit = (index: number): void => {
    onValueChange(value.slice(0, index) + value.slice(index + 1));
    focusBox(index);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>, index: number): void => {
    let typed = event.target.value.replace(NON_DIGITS, "");
    if (typed === "") {
      if (index < value.length) removeDigit(index);
      return;
    }
    // Typing into a box that already holds a digit leaves both in the field: keep the one just typed.
    const held = value[index];
    if (held !== undefined && typed.length === 2) typed = typed.replace(held, "");
    writeDigits(index, typed);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>, index: number): void => {
    // A key that an input method is composing with is the input method's.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key === KEY.backspace && !readOnly && index >= value.length && index > 0) {
      event.preventDefault();
      removeDigit(index - 1);
    } else if (event.key === KEY.arrowLeft && index > 0) {
      event.preventDefault();
      focusBox(index - 1);
    } else if (event.key === KEY.arrowRight && index < length - 1) {
      event.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>, index: number): void => {
    // Taken over entirely, so the browser never pastes text into a single box.
    event.preventDefault();
    if (readOnly) return;
    const pasted = event.clipboardData.getData(CLIPBOARD_TEXT).replace(NON_DIGITS, "");
    if (pasted === "") return;
    // A whole code replaces the whole field, wherever it was pasted.
    if (pasted.length >= length) {
      onValueChange(pasted.slice(0, length));
      focusBox(length - 1);
      return;
    }
    writeDigits(index, pasted);
  };

  /** Copies the whole code, whichever box has focus: one box on its own is not worth copying. */
  const handleCopy = (event: ClipboardEvent<HTMLInputElement>): void => {
    if (value === "") return;
    event.preventDefault();
    event.clipboardData.setData(CLIPBOARD_TEXT, value);
  };

  const handleCut = (event: ClipboardEvent<HTMLInputElement>): void => {
    if (value === "") return;
    event.preventDefault();
    if (readOnly) return;
    event.clipboardData.setData(CLIPBOARD_TEXT, value);
    onValueChange("");
    focusBox(0);
  };

  return (
    <div role="group" aria-label={label} dir="ltr" className={cn("flex justify-center gap-2.5", className)}>
      {Array.from({ length }, (_, index) => (
        <input
          key={index}
          ref={(box) => {
            boxes.current[index] = box;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          // The first box takes a code the browser offers from a message; the others never ask.
          autoComplete={index === 0 ? "one-time-code" : "off"}
          value={value[index] ?? ""}
          disabled={disabled}
          readOnly={readOnly}
          aria-label={getDigitLabel(index + 1, length)}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(
            "size-12 min-w-0 rounded-lg border border-line-strong bg-surface p-0 text-center text-h3 font-semibold text-fg",
            "transition-[border-color,box-shadow] duration-150 ease-standard",
            "hover:not-focus:not-aria-invalid:not-disabled:border-fg-disabled",
            "focus:border-primary-active focus:ring-1 focus:ring-primary-active focus:outline-none",
            "aria-invalid:border-error-solid aria-invalid:focus:border-error-solid aria-invalid:focus:ring-error-solid",
            "disabled:cursor-not-allowed disabled:opacity-48",
          )}
          onChange={(event) => {
            handleChange(event, index);
          }}
          onKeyDown={(event) => {
            handleKeyDown(event, index);
          }}
          onPaste={(event) => {
            handlePaste(event, index);
          }}
          onCopy={handleCopy}
          onCut={handleCut}
          onFocus={(event) => {
            event.target.select();
          }}
        />
      ))}
    </div>
  );
};
