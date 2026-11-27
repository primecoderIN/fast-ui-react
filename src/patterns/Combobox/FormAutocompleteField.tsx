"use client";

import { useId } from "react";
import {
  Controller,
  type Control,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { toErrorText } from "../FormField/error-message";
import { FieldFrame } from "../FormField/FieldFrame";
import type { FieldOrientation } from "../FormField/field-types";
import { Autocomplete, type AutocompleteProps } from "./Autocomplete";

export interface FormAutocompleteFieldProps<TValues extends FieldValues>
  extends Omit<
    AutocompleteProps,
    "name" | "value" | "onValueChange" | "onBlur" | "invalid" | "inputRef" | "id" | "aria-label" | "aria-labelledby"
  > {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  hint?: string | undefined;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /** react-hook-form validation rules, for forms that do not use a schema resolver. */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/** An Autocomplete in a field, bound to a react-hook-form string field holding the text. */
export const FormAutocompleteField = <TValues extends FieldValues>({
  control,
  name,
  label,
  hint,
  orientation,
  rules,
  formatError,
  required,
  disabled = false,
  size = "medium",
  ...autocompleteProps
}: FormAutocompleteFieldProps<TValues>) => {
  // The field's label names the input and its open list of suggestions.
  const labelId = useId();

  return (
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
            labelId={labelId}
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
            <Autocomplete
              {...autocompleteProps}
              inputRef={field.ref}
              aria-labelledby={labelId}
              value={field.value == null ? "" : String(field.value)}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              invalid={fieldState.invalid}
              required={required ?? false}
              disabled={disabled}
              size={size}
            />
          </FieldFrame>
        );
      }}
    />
  );
};
