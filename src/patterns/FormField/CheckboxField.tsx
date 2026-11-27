"use client";

import type { Ref } from "react";
import { Field } from "@base-ui/react/field";
import { CheckboxBox } from "../../components/Checkbox/CheckboxBox";
import { FieldMessages } from "./FieldFrame";
import { fieldChoice, fieldRoot } from "./field-styles";

export interface CheckboxFieldProps {
  label: string;
  checked: boolean;
  /** Called with the new state when the person ticks or clears the box. */
  onCheckedChange: (checked: boolean) => void;
  /** The field's name in a submitted form. */
  name?: string | undefined;
  hint?: string | undefined;
  /** The validation message, in the user's language: shown in red under the box, which it marks invalid. */
  errorMessage?: string | undefined;
  /** Marks the field invalid without a message to show. */
  invalid?: boolean | undefined;
  disabled?: boolean | undefined;
  /** "large" is a 20px box (the default is 17px). */
  size?: "medium" | "large" | undefined;
  /** The checkbox was left. */
  onBlur?: (() => void) | undefined;
  /** The checkbox's hidden input, e.g. for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLInputElement> | undefined;
}

/**
 * A checkbox with its label, hint and error. It is controlled: it shows `checked` and reports a change through
 * `onCheckedChange`. Bound to react-hook-form, it is FormCheckboxField.
 */
export const CheckboxField = ({
  label,
  checked,
  onCheckedChange,
  name,
  hint,
  errorMessage,
  invalid = false,
  onBlur,
  inputRef,
  disabled = false,
  size = "medium",
}: CheckboxFieldProps) => (
  <Field.Root
    {...(name ? { name } : {})}
    invalid={invalid || errorMessage !== undefined}
    disabled={disabled}
    className={fieldRoot()}
  >
    <Field.Label className={fieldChoice}>
      <CheckboxBox
        size={size}
        checked={checked}
        inputRef={inputRef}
        onCheckedChange={onCheckedChange}
        onBlur={onBlur}
      />
      {label}
    </Field.Label>
    <FieldMessages {...(errorMessage === undefined ? {} : { errorMessage })} {...(hint ? { hint } : {})} />
  </Field.Root>
);
