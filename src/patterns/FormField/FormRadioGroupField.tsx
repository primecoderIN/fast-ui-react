"use client";

import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { toErrorText } from "./error-message";
import { RadioGroupField, type RadioGroupFieldProps } from "./RadioGroupField";

export type { RadioOption } from "./RadioGroupField";

export interface FormRadioGroupFieldProps<TValues extends FieldValues>
  extends Omit<RadioGroupFieldProps, "name" | "value" | "onValueChange" | "onBlur" | "errorMessage" | "invalid" | "inputRef"> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: (message: string) => string;
}

/** A RadioGroupField bound to react-hook-form. The field value is the chosen option's `value` string. */
export const FormRadioGroupField = <TValues extends FieldValues>({
  control,
  name,
  formatError,
  required = false,
  disabled = false,
  orientation = "vertical",
  layout = "vertical",
  ...radioGroupProps
}: FormRadioGroupFieldProps<TValues>) => (
  <Controller
    control={control}
    name={name}
    render={({ field, fieldState }) => {
      const errorMessage = toErrorText(fieldState.error?.message, formatError);

      return (
        <RadioGroupField
          {...radioGroupProps}
          required={required}
          disabled={disabled}
          orientation={orientation}
          layout={layout}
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
