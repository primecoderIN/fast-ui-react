"use client";

import { Controller, type Control, type ControllerProps, type FieldPath, type FieldValues } from "react-hook-form";
import { toErrorText } from "../FormField/error-message";
import { MaskedTextField, type MaskedTextFieldProps } from "./MaskedTextField";

export interface FormMaskedFieldProps<TValues extends FieldValues> extends Omit<
  MaskedTextFieldProps,
  "name" | "value" | "onValueChange" | "onBlur" | "errorMessage" | "invalid" | "inputRef"
> {
  /** Control returned by `useForm()`. */
  control: Control<TValues>;
  /** Path to the string field holding the masked (or unmasked, with `valueMode="unmasked"`) value. */
  name: FieldPath<TValues>;
  /** Shown in green once the field has been left with a valid non-empty value. */
  successMessage?: string | undefined;
  /** react-hook-form validation rules for forms without a schema resolver. */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/** A MaskedTextField bound to react-hook-form, with consistent validation error and success display. */
export const FormMaskedField = <TValues extends FieldValues>({
  control,
  name,
  rules,
  formatError,
  successMessage,
  hideLabel = false,
  size = "medium",
  disabled = false,
  ...maskedProps
}: FormMaskedFieldProps<TValues>) => (
  <Controller
    control={control}
    name={name}
    {...(rules ? { rules } : {})}
    render={({ field, fieldState }) => {
      const errorMessage = toErrorText(fieldState.error?.message, formatError);
      const isConfirmed =
        errorMessage === undefined &&
        successMessage !== undefined &&
        fieldState.isTouched &&
        typeof field.value === "string" &&
        field.value !== "";

      return (
        <MaskedTextField
          {...maskedProps}
          hideLabel={hideLabel}
          size={size}
          disabled={disabled}
          name={field.name}
          inputRef={field.ref}
          value={field.value == null ? "" : String(field.value)}
          onValueChange={field.onChange}
          onBlur={field.onBlur}
          invalid={fieldState.invalid}
          {...(errorMessage === undefined ? {} : { errorMessage })}
          {...(isConfirmed ? { successMessage } : {})}
        />
      );
    }}
  />
);
