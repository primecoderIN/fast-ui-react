"use client";

import { Controller, type Control, type ControllerProps, type FieldPath, type FieldValues } from "react-hook-form";
import { ChipGroup, type ChipGroupProps } from "../../components/Chip/Chip";
import { toErrorText } from "./error-message";
import { FieldFrame } from "./FieldFrame";
import type { FieldOrientation } from "./field-types";
import { useFieldIds } from "./use-field-ids";

export type { ChipGroupItem } from "../../components/Chip/Chip";

export interface FormChipGroupFieldProps<TValues extends FieldValues> extends Omit<
  ChipGroupProps,
  "value" | "onValueChange" | "onBlur" | "aria-label" | "aria-labelledby" | "aria-describedby"
> {
  /** Control returned by `useForm()`. */
  control: Control<TValues>;
  /** Path to the `string[]` field holding selected chip values. */
  name: FieldPath<TValues>;
  /** Visible field label. */
  label: string;
  /** Optional helper text shown beneath the chips. */
  hint?: string | undefined;
  /** Displays the required asterisk beside the label. */
  required?: boolean | undefined;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /** Keep the label for assistive technology only. */
  hideLabel?: boolean | undefined;
  /** react-hook-form validation rules for forms without a schema resolver. */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/** A ChipGroup in a field, bound to a react-hook-form `string[]` field. */
export const FormChipGroupField = <TValues extends FieldValues>({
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
  ...chipGroupProps
}: FormChipGroupFieldProps<TValues>) => {
  const { labelId, messageIds, describe } = useFieldIds();

  return (
    <Controller
      control={control}
      name={name}
      {...(rules ? { rules } : {})}
      render={({ field, fieldState }) => {
        const errorMessage = toErrorText(fieldState.error?.message, formatError);
        const describedBy = describe(errorMessage, hint);
        const value: readonly string[] = Array.isArray(field.value) ? (field.value as string[]) : [];

        return (
          <FieldFrame
            name={field.name}
            label={label}
            hideLabel={hideLabel}
            disabled={disabled}
            invalid={fieldState.invalid}
            touched={fieldState.isTouched}
            dirty={fieldState.isDirty}
            triggerLabel
            labelId={labelId}
            messageIds={messageIds}
            {...(hint ? { hint } : {})}
            {...(required ? { required } : {})}
            {...(orientation ? { orientation } : {})}
            {...(errorMessage === undefined ? {} : { errorMessage })}
          >
            <ChipGroup
              {...chipGroupProps}
              value={value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              disabled={disabled}
              aria-labelledby={labelId}
              {...(describedBy ? { "aria-describedby": describedBy } : {})}
            />
          </FieldFrame>
        );
      }}
    />
  );
};
