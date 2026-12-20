"use client";

import { Controller, type Control, type ControllerProps, type FieldPath, type FieldValues } from "react-hook-form";
import { toErrorText } from "../FormField/error-message";
import { FieldFrame } from "../FormField/FieldFrame";
import type { FieldOrientation } from "../FormField/field-types";
import { useFieldIds } from "../FormField/use-field-ids";
import { TimeInput, type TimeInputProps } from "./TimeInput";

export type { TimeInputLabels } from "./TimeInput";
export type { TimeHourCycle } from "./time-segments";

export interface FormTimeInputFieldProps<TValues extends FieldValues> extends Omit<
  TimeInputProps,
  | "value"
  | "onValueChange"
  | "onBlur"
  | "invalid"
  | "inputRef"
  | "id"
  | "aria-label"
  | "aria-labelledby"
  | "aria-describedby"
> {
  /** Control returned by `useForm()`. */
  control: Control<TValues>;
  /** Path to the string field holding `"HH:mm"` (or `"HH:mm:ss"` with `showSeconds`). */
  name: FieldPath<TValues>;
  /** Visible field label. */
  label: string;
  /** Optional helper text shown beneath the input. */
  hint?: string | undefined;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /** Keep the label for assistive technology only. */
  hideLabel?: boolean | undefined;
  /** react-hook-form validation rules for forms without a schema resolver. */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/** A TimeInput in a field, bound to a react-hook-form field holding `"HH:mm"` (or `"HH:mm:ss"`). */
export const FormTimeInputField = <TValues extends FieldValues>({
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
  ...inputProps
}: FormTimeInputFieldProps<TValues>) => {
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
            <TimeInput
              {...inputProps}
              value={field.value == null ? "" : String(field.value)}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              inputRef={field.ref}
              aria-labelledby={labelId}
              {...(describedBy ? { "aria-describedby": describedBy } : {})}
              invalid={fieldState.invalid}
              required={required}
              disabled={disabled}
              size={size}
            />
          </FieldFrame>
        );
      }}
    />
  );
};
