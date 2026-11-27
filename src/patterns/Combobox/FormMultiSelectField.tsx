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
import { MultiSelect, type MultiSelectProps } from "./MultiSelect";

export type { MultiSelectLabels } from "./MultiSelect";

export interface FormMultiSelectFieldProps<TValues extends FieldValues>
  extends Omit<
    MultiSelectProps,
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

/** A MultiSelect in a field, bound to a react-hook-form field holding an array of the chosen options' `value`s. */
export const FormMultiSelectField = <TValues extends FieldValues>({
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
  ...multiSelectProps
}: FormMultiSelectFieldProps<TValues>) => {
  // The field's label names the input and its open list of options.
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
            <MultiSelect
              {...multiSelectProps}
              inputRef={field.ref}
              aria-labelledby={labelId}
              value={Array.isArray(field.value) ? (field.value as string[]) : []}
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
