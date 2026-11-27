"use client";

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
import { useFieldIds } from "../FormField/use-field-ids";
import type { DateRangeValue } from "./Calendar";
import { DateRangePicker, type DateRangePickerProps } from "./DateRangePicker";

export type { DateRangePickerLabels } from "./DateRangePicker";

export interface FormDateRangeFieldProps<TValues extends FieldValues>
  extends Omit<
    DateRangePickerProps,
    "value" | "onValueChange" | "onBlur" | "invalid" | "triggerRef" | "id" | "aria-label" | "aria-labelledby" | "aria-describedby"
  > {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  hint?: string | undefined;
  required?: boolean | undefined;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /** Keep the label for assistive technology only. */
  hideLabel?: boolean | undefined;
  /**
   * react-hook-form validation rules, for forms that do not use a schema resolver. The value is an object that is
   * never empty, so `required` does not apply: use `validate`, e.g. `(range) => range.end !== "" || "Pick both days"`.
   */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

const EMPTY: DateRangeValue = { start: "", end: "" };

/** A DateRangePicker in a field, bound to a react-hook-form field holding `{ start, end }`, "yyyy-MM-dd" each. */
export const FormDateRangeField = <TValues extends FieldValues>({
  control,
  name,
  label,
  hint,
  required,
  orientation,
  hideLabel = false,
  rules,
  formatError,
  disabled = false,
  size = "medium",
  ...pickerProps
}: FormDateRangeFieldProps<TValues>) => {
  // The picker is a button, which Base UI's Field does not describe, so it names its message and hint itself.
  const { labelId, messageIds, describe } = useFieldIds();

  return (
    <Controller
      control={control}
      name={name}
      {...(rules ? { rules } : {})}
      render={({ field, fieldState }) => {
        const errorMessage = toErrorText(fieldState.error?.message, formatError);
        const describedBy = describe(errorMessage, hint);
        const value = field.value as Partial<DateRangeValue> | null | undefined;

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
            messageIds={messageIds}
            {...(hint ? { hint } : {})}
            {...(required ? { required } : {})}
            {...(orientation ? { orientation } : {})}
            {...(errorMessage === undefined ? {} : { errorMessage })}
          >
            <DateRangePicker
              {...pickerProps}
              value={{ ...EMPTY, ...value }}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              triggerRef={field.ref}
              aria-labelledby={labelId}
              {...(describedBy ? { "aria-describedby": describedBy } : {})}
              invalid={fieldState.invalid}
              disabled={disabled}
              size={size}
            />
          </FieldFrame>
        );
      }}
    />
  );
};
