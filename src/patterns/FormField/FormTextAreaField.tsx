"use client";

import {
  Controller,
  type Control,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { toErrorText } from "./error-message";
import { TextAreaField, type TextAreaFieldProps } from "./TextAreaField";

export interface FormTextAreaFieldProps<TValues extends FieldValues>
  extends Omit<TextAreaFieldProps, "name" | "value" | "onValueChange" | "onBlur" | "errorMessage" | "invalid" | "inputRef"> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  /** react-hook-form validation rules, for forms that do not use a schema resolver. */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/** A TextAreaField bound to react-hook-form, with consistent error display. */
export const FormTextAreaField = <TValues extends FieldValues>({
  control,
  name,
  rules,
  formatError,
  disabled = false,
  size = "medium",
  resize = "vertical",
  ...textAreaProps
}: FormTextAreaFieldProps<TValues>) => (
  <Controller
    control={control}
    name={name}
    {...(rules ? { rules } : {})}
    render={({ field, fieldState }) => {
      const errorMessage = toErrorText(fieldState.error?.message, formatError);

      return (
        <TextAreaField
          {...textAreaProps}
          disabled={disabled}
          size={size}
          resize={resize}
          name={field.name}
          inputRef={field.ref}
          value={field.value == null ? "" : String(field.value)}
          onValueChange={field.onChange}
          onBlur={field.onBlur}
          invalid={fieldState.invalid}
          {...(errorMessage === undefined ? {} : { errorMessage })}
        />
      );
    }}
  />
);
