"use client";

import type { ComponentPropsWithoutRef, Ref } from "react";
import { Field } from "@base-ui/react/field";
import { cn } from "../../utils/cn";
import { FieldFrame } from "./FieldFrame";
import type { FieldOrientation, FieldSize } from "./field-types";
import { fieldControl } from "./field-styles";

export interface TextAreaFieldProps {
  label: string;
  /** The text in the field. */
  value: string;
  /** Called with the new text as the person types. */
  onValueChange: (value: string) => void;
  /** The field's name in a submitted form. */
  name?: string | undefined;
  hint?: string | undefined;
  /** The validation message, in the user's language: shown in red under the field, which it marks invalid. */
  errorMessage?: string | undefined;
  /** Marks the field invalid without a message to show. */
  invalid?: boolean | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  placeholder?: string | undefined;
  maxLength?: number | undefined;
  rows?: number | undefined;
  autoComplete?: ComponentPropsWithoutRef<"textarea">["autoComplete"] | undefined;
  /** "small" is the compact density. */
  size?: FieldSize | undefined;
  /** Which way the user can drag the corner to resize. Defaults to vertical. */
  resize?: "none" | "vertical" | "horizontal" | "both" | undefined;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /** The text area was left. */
  onBlur?: (() => void) | undefined;
  /** The `<textarea>`, e.g. for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLTextAreaElement> | undefined;
}

/**
 * A labelled multi-line input with the design system's hint and error. It is controlled: it shows `value` and
 * reports each change through `onValueChange`. Bound to react-hook-form, it is FormTextAreaField.
 */
export const TextAreaField = ({
  label,
  value,
  onValueChange,
  name,
  hint,
  errorMessage,
  invalid = false,
  required,
  placeholder,
  maxLength,
  rows,
  autoComplete,
  orientation,
  onBlur,
  inputRef,
  disabled = false,
  size = "medium",
  resize = "vertical",
}: TextAreaFieldProps) => {
  const isInvalid = invalid || errorMessage !== undefined;

  return (
    <FieldFrame
      label={label}
      disabled={disabled}
      invalid={isInvalid}
      size={size}
      {...(name ? { name } : {})}
      {...(hint ? { hint } : {})}
      {...(required ? { required } : {})}
      {...(orientation ? { orientation } : {})}
      {...(errorMessage === undefined ? {} : { errorMessage })}
    >
      <Field.Control
        // Field.Control is typed for an <input>; here it renders the <textarea> the ref points to.
        ref={inputRef as Ref<HTMLInputElement> | undefined}
        render={<textarea rows={rows} />}
        className={cn(
          fieldControl({ size }),
          "block min-h-19 resize-y py-2.5 placeholder:text-fg-tertiary",
          "data-[resize=none]:resize-none data-[resize=horizontal]:resize-x data-[resize=both]:resize",
        )}
        data-resize={resize}
        data-invalid={isInvalid || undefined}
        disabled={disabled}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete={autoComplete}
        aria-required={required || undefined}
        value={value}
        onValueChange={(next) => {
          onValueChange(next);
        }}
        onBlur={onBlur}
      />
    </FieldFrame>
  );
};
