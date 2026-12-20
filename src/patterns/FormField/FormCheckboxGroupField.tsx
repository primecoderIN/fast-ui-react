"use client";

import { Controller, type Control, type ControllerProps, type FieldPath, type FieldValues } from "react-hook-form";
import { toErrorText } from "./error-message";
import { CheckboxGroupField, type CheckboxGroupFieldProps } from "./CheckboxGroupField";

export type { CheckboxOption } from "./CheckboxGroupField";

export interface FormCheckboxGroupFieldProps<TValues extends FieldValues> extends Omit<
  CheckboxGroupFieldProps,
  "name" | "value" | "onValueChange" | "onBlur" | "errorMessage" | "invalid" | "inputRef"
> {
  /** Control returned by `useForm()`. */
  control: Control<TValues>;
  /** Path to the `string[]` field holding checked option values. */
  name: FieldPath<TValues>;
  /** react-hook-form validation rules for forms without a schema resolver. */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/** A CheckboxGroupField bound to react-hook-form. The field value is an array of checked option `value`s. */
export const FormCheckboxGroupField = <TValues extends FieldValues>({
  control,
  name,
  rules,
  formatError,
  required = false,
  disabled = false,
  orientation = "vertical",
  layout = "vertical",
  size = "medium",
  ...checkboxGroupProps
}: FormCheckboxGroupFieldProps<TValues>) => (
  <Controller
    control={control}
    name={name}
    {...(rules ? { rules } : {})}
    render={({ field, fieldState }) => {
      const errorMessage = toErrorText(fieldState.error?.message, formatError);
      const value: readonly string[] = Array.isArray(field.value) ? (field.value as string[]) : [];

      return (
        <CheckboxGroupField
          {...checkboxGroupProps}
          required={required}
          disabled={disabled}
          orientation={orientation}
          layout={layout}
          size={size}
          name={field.name}
          inputRef={field.ref}
          value={value}
          onValueChange={field.onChange}
          onBlur={field.onBlur}
          invalid={fieldState.invalid}
          {...(errorMessage === undefined ? {} : { errorMessage })}
        />
      );
    }}
  />
);
