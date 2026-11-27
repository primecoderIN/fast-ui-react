"use client";

import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { toErrorText } from "./error-message";
import { SelectField, type SelectFieldProps } from "./SelectField";

export type { SelectOption } from "./SelectField";

export interface FormSelectFieldProps<TValues extends FieldValues>
  extends Omit<SelectFieldProps, "name" | "value" | "onValueChange" | "onBlur" | "errorMessage" | "invalid" | "inputRef"> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: (message: string) => string;
}

/** A SelectField bound to react-hook-form. The field value is the selected option's `value` string. */
export const FormSelectField = <TValues extends FieldValues>({
  control,
  name,
  formatError,
  disabled = false,
  size = "medium",
  hideLabel = false,
  ...selectProps
}: FormSelectFieldProps<TValues>) => (
  <Controller
    control={control}
    name={name}
    render={({ field, fieldState }) => {
      const errorMessage = toErrorText(fieldState.error?.message, formatError);

      return (
        <SelectField
          {...selectProps}
          disabled={disabled}
          size={size}
          hideLabel={hideLabel}
          name={field.name}
          inputRef={field.ref}
          value={typeof field.value === "string" ? field.value : ""}
          onValueChange={field.onChange}
          onBlur={field.onBlur}
          invalid={fieldState.invalid}
          {...(errorMessage === undefined ? {} : { errorMessage })}
        />
      );
    }}
  />
);
