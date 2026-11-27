"use client";

import {
  Controller,
  type Control,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { toErrorText } from "./error-message";
import { CheckboxField, type CheckboxFieldProps } from "./CheckboxField";

export interface FormCheckboxFieldProps<TValues extends FieldValues>
  extends Omit<
    CheckboxFieldProps,
    "name" | "checked" | "onCheckedChange" | "onBlur" | "errorMessage" | "invalid" | "inputRef"
  > {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  /**
   * react-hook-form validation rules, for forms that do not use a schema resolver (e.g. `{ required: "namespace:key" }`):
   * the message is shown as the field's error, through `formatError`.
   */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
  /** Called after the value changes. */
  onCheckedChange?: ((checked: boolean) => void) | undefined;
}

/** A CheckboxField bound to a boolean react-hook-form field, with consistent error display. */
export const FormCheckboxField = <TValues extends FieldValues>({
  control,
  name,
  rules,
  formatError,
  onCheckedChange,
  disabled = false,
  size = "medium",
  ...checkboxProps
}: FormCheckboxFieldProps<TValues>) => (
  <Controller
    control={control}
    name={name}
    {...(rules ? { rules } : {})}
    render={({ field, fieldState }) => {
      const errorMessage = toErrorText(fieldState.error?.message, formatError);

      return (
        <CheckboxField
          {...checkboxProps}
          disabled={disabled}
          size={size}
          name={field.name}
          inputRef={field.ref}
          checked={field.value === true}
          onCheckedChange={(checked) => {
            field.onChange(checked);
            onCheckedChange?.(checked);
          }}
          onBlur={field.onBlur}
          invalid={fieldState.invalid}
          {...(errorMessage === undefined ? {} : { errorMessage })}
        />
      );
    }}
  />
);
