"use client";

import type { Ref } from "react";
import { Field } from "@base-ui/react/field";
import { Switch } from "@base-ui/react/switch";
import { cn } from "../../utils/cn";
import { fieldChoice } from "./field-styles";

/** Figma: a 36x20 track with a 14px thumb, 2px in from the edges, so it travels 18px (the other way in RTL). */
const SWITCH_TRACK = [
  "box-border inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-pill border-0 bg-line p-0.5 outline-none",
  "transition-colors duration-150 ease-standard",
  "not-data-disabled:data-checked:bg-primary",
  "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page",
  "data-disabled:cursor-not-allowed data-disabled:bg-subtle",
].join(" ");

const SWITCH_THUMB = [
  "block size-3.5 rounded-full bg-white shadow-sm transition-transform duration-150 ease-standard",
  "ltr:data-checked:translate-x-4.5 rtl:data-checked:-translate-x-4.5",
  "data-disabled:bg-fg-disabled data-disabled:shadow-none",
].join(" ");

export interface SwitchFieldProps {
  label: string;
  checked: boolean;
  /** Called with the new state when the person flips the switch. */
  onCheckedChange: (checked: boolean) => void;
  /** The field's name in a submitted form. */
  name?: string | undefined;
  /**
   * Show the switch alone, with the label kept for assistive technology. For a
   * layout that draws the label itself, e.g. in a label column.
   */
  hideLabel?: boolean | undefined;
  disabled?: boolean | undefined;
  /** Marks the switch invalid for assistive technology. */
  invalid?: boolean | undefined;
  /** The switch was left. */
  onBlur?: (() => void) | undefined;
  /** The switch's hidden input, e.g. for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLInputElement> | undefined;
}

/**
 * A switch with its label: a settings row, the label at the start and the switch at the far end. It is
 * controlled: it shows `checked` and reports a change through `onCheckedChange`. Bound to react-hook-form, it is
 * FormSwitchField.
 */
export const SwitchField = ({
  label,
  checked,
  onCheckedChange,
  name,
  onBlur,
  inputRef,
  invalid = false,
  hideLabel = false,
  disabled = false,
}: SwitchFieldProps) => {
  const toggle = (
    <Switch.Root
      className={SWITCH_TRACK}
      checked={checked}
      inputRef={inputRef}
      onCheckedChange={(next) => {
        onCheckedChange(next);
      }}
      onBlur={onBlur}
      {...(hideLabel ? { "aria-label": label } : {})}
    >
      <Switch.Thumb className={SWITCH_THUMB} />
    </Switch.Root>
  );

  return (
    <Field.Root {...(name ? { name } : {})} invalid={invalid} disabled={disabled}>
      {hideLabel ? (
        toggle
      ) : (
        <Field.Label className={cn(fieldChoice, "flex justify-between gap-3")}>
          {label}
          {toggle}
        </Field.Label>
      )}
    </Field.Root>
  );
};
