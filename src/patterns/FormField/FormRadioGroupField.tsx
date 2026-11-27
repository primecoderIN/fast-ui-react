"use client";

import {
  Controller,
  type Control,
  type ControllerProps,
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
  /**
   * react-hook-form validation rules, for forms that do not use a schema resolver (e.g. `{ required: "namespace:key" }`):
   * the message is shown as the field's error, through `formatError`.
   */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/** A RadioGroupField bound to react-hook-form. The field value is the chosen option's `value` string. */
export const FormRadioGroupField = <TValues extends FieldValues>({
  control,
  name,
  rules,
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
    {...(rules ? { rules } : {})}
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
