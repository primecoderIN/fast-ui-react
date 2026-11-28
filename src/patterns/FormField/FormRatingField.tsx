"use client";

import { Controller, type Control, type ControllerProps, type FieldPath, type FieldValues } from "react-hook-form";
import { Rating, type RatingProps } from "../../components/Rating/Rating";
import { toErrorText } from "./error-message";
import { FieldFrame } from "./FieldFrame";
import type { FieldOrientation } from "./field-types";
import { useFieldIds } from "./use-field-ids";

export interface FormRatingFieldProps<TValues extends FieldValues> extends Omit<
  RatingProps,
  | "name"
  | "value"
  | "onValueChange"
  | "readOnly"
  | "onBlur"
  | "invalid"
  | "inputRef"
  | "aria-label"
  | "aria-labelledby"
  | "aria-describedby"
  | "className"
> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  hint?: string | undefined;
  /** The label shows the asterisk and the group is announced as required. Validation is the form's (`rules`). */
  required?: boolean | undefined;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /** react-hook-form validation rules, for forms that do not use a schema resolver. */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/** A Rating in a field, bound to a react-hook-form field holding a number from 0 (none) to the number of stars. */
export const FormRatingField = <TValues extends FieldValues>({
  control,
  name,
  label,
  hint,
  required,
  orientation,
  rules,
  formatError,
  disabled = false,
  ...ratingProps
}: FormRatingFieldProps<TValues>) => {
  // The stars are plain inputs, which Base UI's Field does not describe, so the group names its label, message and
  // hint itself.
  const { labelId, messageIds, describe } = useFieldIds();

  return (
    <Controller
      control={control}
      name={name}
      {...(rules ? { rules } : {})}
      render={({ field, fieldState }) => {
        const errorMessage = toErrorText(fieldState.error?.message, formatError);
        const describedBy = describe(errorMessage, hint);

        return (
          <FieldFrame
            name={field.name}
            label={label}
            labelId={labelId}
            triggerLabel
            messageIds={messageIds}
            disabled={disabled}
            invalid={fieldState.invalid}
            touched={fieldState.isTouched}
            dirty={fieldState.isDirty}
            {...(hint ? { hint } : {})}
            {...(required ? { required } : {})}
            {...(orientation ? { orientation } : {})}
            {...(errorMessage === undefined ? {} : { errorMessage })}
          >
            <Rating
              {...ratingProps}
              inputRef={field.ref}
              aria-labelledby={labelId}
              {...(describedBy ? { "aria-describedby": describedBy } : {})}
              name={field.name}
              value={typeof field.value === "number" ? field.value : 0}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              invalid={fieldState.invalid}
              required={required}
              disabled={disabled}
            />
          </FieldFrame>
        );
      }}
    />
  );
};
