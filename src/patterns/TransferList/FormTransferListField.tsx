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
import { TransferList, type TransferListProps } from "./TransferList";

export type { TransferListLabels } from "./TransferList";

export interface FormTransferListFieldProps<TValues extends FieldValues>
  extends Omit<TransferListProps, "value" | "onValueChange" | "aria-label" | "aria-labelledby" | "aria-describedby" | "className"> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  hint?: string | undefined;
  required?: boolean | undefined;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /** react-hook-form validation rules, for forms that do not use a schema resolver. */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/** A TransferList in a field, bound to a react-hook-form field holding an array of the `id`s of the chosen items. */
export const FormTransferListField = <TValues extends FieldValues>({
  control,
  name,
  label,
  hint,
  required,
  orientation,
  rules,
  formatError,
  disabled = false,
  ...transferProps
}: FormTransferListFieldProps<TValues>) => {
  // The two lists are a group, which Base UI's Field does not describe, so it names its label, message and hint itself.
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
            <TransferList
              {...transferProps}
              aria-labelledby={labelId}
              {...(describedBy ? { "aria-describedby": describedBy } : {})}
              value={Array.isArray(field.value) ? (field.value as string[]) : []}
              onValueChange={(next) => {
                field.onChange(next);
                field.onBlur();
              }}
              disabled={disabled}
            />
          </FieldFrame>
        );
      }}
    />
  );
};
