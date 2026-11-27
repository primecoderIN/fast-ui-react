"use client";

import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { Field } from "@base-ui/react/field";
import { CheckboxBox } from "../../components/Checkbox/CheckboxBox";
import { toErrorText } from "./error-message";
import { FieldMessages } from "./FieldFrame";
import { fieldChoice, fieldRoot } from "./field-styles";

export interface FormCheckboxFieldProps<TValues extends FieldValues> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  hint?: string;
  disabled?: boolean;
  /** "large" is a 20px box (the default is 17px). */
  size?: "medium" | "large";
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: (message: string) => string;
  /** Called after the value changes. */
  onCheckedChange?: (checked: boolean) => void;
}

/** A checkbox bound to a boolean react-hook-form field, with consistent error display. */
export const FormCheckboxField = <TValues extends FieldValues>({
  control,
  name,
  label,
  hint,
  disabled = false,
  size = "medium",
  formatError,
  onCheckedChange,
}: FormCheckboxFieldProps<TValues>) => (
  <Controller
    control={control}
    name={name}
    render={({ field, fieldState }) => {
      const errorMessage = toErrorText(fieldState.error?.message, formatError);

      return (
        <Field.Root
          name={field.name}
          invalid={fieldState.invalid}
          touched={fieldState.isTouched}
          dirty={fieldState.isDirty}
          disabled={disabled}
          className={fieldRoot()}
        >
          <Field.Label className={fieldChoice}>
            <CheckboxBox
              size={size}
              checked={field.value === true}
              inputRef={field.ref}
              onCheckedChange={(checked) => {
                field.onChange(checked);
                onCheckedChange?.(checked);
              }}
              onBlur={field.onBlur}
            />
            {label}
          </Field.Label>
          <FieldMessages
            {...(errorMessage === undefined ? {} : { errorMessage })}
            {...(hint ? { hint } : {})}
          />
        </Field.Root>
      );
    }}
  />
);
