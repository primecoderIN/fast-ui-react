"use client";

import { useId } from "react";
import { Controller, type Control, type ControllerProps, type FieldPath, type FieldValues } from "react-hook-form";
import { toErrorText } from "../FormField/error-message";
import { FieldFrame } from "../FormField/FieldFrame";
import type { FieldOrientation, FieldSize } from "../FormField/field-types";
import { DateTimePicker, type DateTimePickerProps } from "./DateTimePicker";

export interface FormDateTimeFieldProps<TValues extends FieldValues>
  extends Pick<
    DateTimePickerProps,
    | "mode"
    | "showSeconds"
    | "min"
    | "max"
    | "defaultTime"
    | "showNow"
    | "display"
    | "placeholder"
    | "labels"
    | "locale"
    | "icon"
    | "id"
  > {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  hint?: string | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  /** "small" is the compact density. */
  size?: FieldSize | undefined;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /** Keep the label for assistive technology only, e.g. a time in a table row. */
  hideLabel?: boolean | undefined;
  /**
   * Offer Clear. By default a field that is not `required` can be cleared and one that is cannot.
   */
  clearable?: boolean | undefined;
  /** react-hook-form validation rules, for forms that do not use a schema resolver. */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (such as a translation key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/**
 * A date, a date and time or a time, picked from a panel and bound to react-hook-form: the field
 * value is the text a native input holds ("2026-10-24", "2026-10-24T14:05", "14:05"), so it takes
 * the place of `FormTextField type="date"` (or "time") with the schema and the request code
 * unchanged. See DateTimePicker for what the panel offers.
 */
export const FormDateTimeField = <TValues extends FieldValues>({
  control,
  name,
  label,
  hint,
  required,
  disabled = false,
  size = "medium",
  orientation,
  hideLabel = false,
  clearable,
  rules,
  formatError,
  ...pickerProps
}: FormDateTimeFieldProps<TValues>) => {
  const labelId = useId();
  // The picker is a button, which Base UI's Field does not describe, so it names its message and hint itself.
  const errorId = useId();
  const hintId = useId();

  return (
    <Controller
      control={control}
      name={name}
      {...(rules ? { rules } : {})}
      render={({ field, fieldState }) => {
        const errorMessage = toErrorText(fieldState.error?.message, formatError);
        const describedBy = [errorMessage === undefined ? null : errorId, hint ? hintId : null]
          .filter((id) => id !== null)
          .join(" ");

        return (
          <FieldFrame
            name={field.name}
            label={label}
            hideLabel={hideLabel}
            disabled={disabled}
            invalid={fieldState.invalid}
            touched={fieldState.isTouched}
            dirty={fieldState.isDirty}
            size={size}
            triggerLabel
            labelId={labelId}
            messageIds={{ error: errorId, hint: hintId }}
            {...(hint ? { hint } : {})}
            {...(required ? { required } : {})}
            {...(orientation ? { orientation } : {})}
            {...(errorMessage === undefined ? {} : { errorMessage })}
          >
            <DateTimePicker
              {...pickerProps}
              value={typeof field.value === "string" ? field.value : ""}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              triggerRef={field.ref}
              aria-labelledby={labelId}
              {...(describedBy ? { "aria-describedby": describedBy } : {})}
              invalid={fieldState.invalid}
              disabled={disabled}
              size={size}
              clearable={clearable ?? !required}
            />
          </FieldFrame>
        );
      }}
    />
  );
};
