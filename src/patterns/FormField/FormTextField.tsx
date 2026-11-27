"use client";

import {
  Controller,
  type Control,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { toErrorText } from "./error-message";
import { TextField, type TextFieldProps } from "./TextField";

export interface FormTextFieldProps<TValues extends FieldValues>
  extends Omit<TextFieldProps, "name" | "value" | "onValueChange" | "onBlur" | "errorMessage" | "invalid" | "inputRef"> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  /**
   * Shown in green, with a check, once the field has been left with a value
   * that passes validation. For confirmations such as "Name is available".
   */
  successMessage?: string | undefined;
  /**
   * react-hook-form validation rules, for forms that do not use a schema
   * resolver (e.g. `{ required: "namespace:key" }`).
   */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /**
   * Validation messages are i18n keys. This turns the stored message into
   * display text; without it the message is shown as is.
   */
  formatError?: ((message: string) => string) | undefined;
}

/** A TextField bound to react-hook-form, with consistent error display. */
export const FormTextField = <TValues extends FieldValues>({
  control,
  name,
  rules,
  formatError,
  successMessage,
  hideLabel = false,
  size = "medium",
  type = "text",
  disabled = false,
  ...textFieldProps
}: FormTextFieldProps<TValues>) => (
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
        <TextField
          {...textFieldProps}
          hideLabel={hideLabel}
          size={size}
          type={type}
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
