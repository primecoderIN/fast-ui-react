"use client";

import { useId, type ReactNode } from "react";
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { toErrorText } from "../FormField/error-message";
import { FieldFrame } from "../FormField/FieldFrame";
import type { FieldOrientation, FieldSize } from "../FormField/field-types";
import { TreeSelect, type TreeSelectOption } from "./TreeSelect";

export interface FormTreeSelectFieldProps<TValues extends FieldValues> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  options: readonly TreeSelectOption[];
  noMatchesLabel: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  /** "small" is the compact density. */
  size?: FieldSize;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation;
  /** A decorative icon at the start of the box. */
  contentBefore?: ReactNode;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: (message: string) => string;
}

/** A TreeSelect in a field, bound to a react-hook-form field holding the chosen option's id (or null). */
export const FormTreeSelectField = <TValues extends FieldValues>({
  control,
  name,
  label,
  options,
  noMatchesLabel,
  placeholder,
  required,
  disabled = false,
  size = "medium",
  orientation,
  contentBefore,
  formatError,
}: FormTreeSelectFieldProps<TValues>) => {
  // The field's label names the input and its open list of options.
  const labelId = useId();

  return (
    <Controller
      control={control}
      name={name}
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
            {...(required ? { required } : {})}
            {...(orientation ? { orientation } : {})}
            {...(errorMessage === undefined ? {} : { errorMessage })}
          >
            <TreeSelect
              ref={field.ref}
              aria-labelledby={labelId}
              options={options}
              value={typeof field.value === "string" && field.value !== "" ? field.value : null}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              invalid={fieldState.invalid}
              required={required ?? false}
              disabled={disabled}
              noMatchesLabel={noMatchesLabel}
              size={size}
              {...(contentBefore ? { contentBefore } : {})}
              {...(placeholder ? { placeholder } : {})}
            />
          </FieldFrame>
        );
      }}
    />
  );
};
