"use client";

import {
  Controller,
  type Control,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { Slider, type SliderProps } from "../../components/Slider/Slider";
import { toErrorText } from "./error-message";
import { FieldFrame } from "./FieldFrame";
import type { FieldOrientation } from "./field-types";
import { useFieldIds } from "./use-field-ids";

export interface FormSliderFieldProps<TValues extends FieldValues>
  extends Omit<
    SliderProps,
    "name" | "value" | "onValueChange" | "onValueCommitted" | "onBlur" | "invalid" | "id" | "aria-label" | "aria-labelledby" | "aria-describedby" | "className"
  > {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  hint?: string | undefined;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /** Keep the label for assistive technology only. */
  hideLabel?: boolean | undefined;
  /** react-hook-form validation rules, for forms that do not use a schema resolver. */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/**
 * A Slider in a field, bound to a react-hook-form field holding a number, or an array of numbers for a range
 * (a thumb for each; name them with `thumbLabels`). A field with no value starts at `min`.
 */
export const FormSliderField = <TValues extends FieldValues>({
  control,
  name,
  label,
  hint,
  orientation,
  hideLabel = false,
  rules,
  formatError,
  disabled = false,
  min = 0,
  ...sliderProps
}: FormSliderFieldProps<TValues>) => {
  // The slider's thumb is not described by Base UI's Field, so it names its label, message and hint itself.
  const { labelId, messageIds, describe } = useFieldIds();

  return (
    <Controller
      control={control}
      name={name}
      {...(rules ? { rules } : {})}
      render={({ field, fieldState }) => {
        const errorMessage = toErrorText(fieldState.error?.message, formatError);
        const describedBy = describe(errorMessage, hint);
        const value: number | number[] =
          typeof field.value === "number" ? field.value : Array.isArray(field.value) ? (field.value as number[]) : min;

        return (
          <FieldFrame
            name={field.name}
            label={label}
            hideLabel={hideLabel}
            labelId={labelId}
            triggerLabel
            messageIds={messageIds}
            disabled={disabled}
            invalid={fieldState.invalid}
            touched={fieldState.isTouched}
            dirty={fieldState.isDirty}
            {...(hint ? { hint } : {})}
            {...(orientation ? { orientation } : {})}
            {...(errorMessage === undefined ? {} : { errorMessage })}
          >
            <Slider
              {...sliderProps}
              min={min}
              aria-labelledby={labelId}
              {...(describedBy ? { "aria-describedby": describedBy } : {})}
              name={field.name}
              value={value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              invalid={fieldState.invalid}
              disabled={disabled}
            />
          </FieldFrame>
        );
      }}
    />
  );
};
