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
import { ColorPicker, type ColorPickerProps } from "./ColorPicker";

export type { ColorPickerLabels } from "./ColorPicker";

export interface FormColorFieldProps<TValues extends FieldValues>
  extends Omit<
    ColorPickerProps,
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
  /** react-hook-form validation rules, for forms that do not use a schema resolver. */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/** A ColorPicker in a field, bound to a react-hook-form string field holding the colour as "#rrggbb" (or "" for none). */
export const FormColorField = <TValues extends FieldValues>({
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
}: FormColorFieldProps<TValues>) => {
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
            <ColorPicker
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
            />
          </FieldFrame>
        );
      }}
    />
  );
};
