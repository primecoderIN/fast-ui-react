"use client";

import type { ComponentPropsWithoutRef } from "react";
import {
  Controller,
  type Control,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { Field } from "@base-ui/react/field";
import { cn } from "../../utils/cn";
import { toErrorText } from "./error-message";
import { FieldFrame } from "./FieldFrame";
import type { FieldOrientation, FieldSize } from "./field-types";
import { fieldControl } from "./field-styles";

export interface FormTextAreaFieldProps<TValues extends FieldValues> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
  autoComplete?: ComponentPropsWithoutRef<"textarea">["autoComplete"];
  /** "small" is the compact density. */
  size?: FieldSize;
  /** Which way the user can drag the corner to resize. Defaults to vertical. */
  resize?: "none" | "vertical" | "horizontal" | "both";
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation;
  /** react-hook-form validation rules, for forms that do not use a schema resolver. */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"];
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: (message: string) => string;
}

/** A labelled multi-line input bound to react-hook-form, with consistent error display. */
export const FormTextAreaField = <TValues extends FieldValues>({
  control,
  name,
  label,
  hint,
  required,
  disabled = false,
  placeholder,
  maxLength,
  rows,
  autoComplete,
  rules,
  formatError,
  orientation,
  size = "medium",
  resize = "vertical",
}: FormTextAreaFieldProps<TValues>) => (
  <Controller
    control={control}
    name={name}
    {...(rules ? { rules } : {})}
    render={({ field, fieldState }) => {
      const errorMessage = toErrorText(fieldState.error?.message, formatError);

      return (
        <FieldFrame
          name={field.name}
          label={label}
          disabled={disabled}
          invalid={fieldState.invalid}
          touched={fieldState.isTouched}
          dirty={fieldState.isDirty}
          size={size}
          {...(hint ? { hint } : {})}
          {...(required ? { required } : {})}
          {...(orientation ? { orientation } : {})}
          {...(errorMessage === undefined ? {} : { errorMessage })}
        >
          <Field.Control
            ref={field.ref}
            render={<textarea rows={rows} />}
            className={cn(
              fieldControl({ size }),
              "block min-h-19 resize-y py-2.5 placeholder:text-fg-tertiary",
              "data-[resize=none]:resize-none data-[resize=horizontal]:resize-x data-[resize=both]:resize",
            )}
            data-resize={resize}
            data-invalid={fieldState.invalid || undefined}
            disabled={disabled}
            placeholder={placeholder}
            maxLength={maxLength}
            autoComplete={autoComplete}
            aria-required={required || undefined}
            value={field.value == null ? "" : String(field.value)}
            onValueChange={(value) => {
              field.onChange(value);
            }}
            onBlur={field.onBlur}
          />
        </FieldFrame>
      );
    }}
  />
);
