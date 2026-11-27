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
import { TagsInput, type TagsInputProps } from "./TagsInput";

export type { TagsInputLabels } from "./TagsInput";

export interface FormTagsInputFieldProps<TValues extends FieldValues>
  extends Omit<
    TagsInputProps,
    "value" | "onValueChange" | "onBlur" | "invalid" | "inputRef" | "id" | "aria-label" | "aria-labelledby" | "aria-describedby"
  > {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  hint?: string | undefined;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /** react-hook-form validation rules, for forms that do not use a schema resolver. */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/** A TagsInput in a field, bound to a react-hook-form field holding an array of strings. */
export const FormTagsInputField = <TValues extends FieldValues>({
  control,
  name,
  label,
  hint,
  orientation,
  rules,
  formatError,
  required,
  disabled = false,
  size = "medium",
  ...tagsInputProps
}: FormTagsInputFieldProps<TValues>) => {
  // The input is a plain one, which Base UI's Field does not describe, so it names its message and hint itself.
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
            messageIds={messageIds}
            disabled={disabled}
            invalid={fieldState.invalid}
            touched={fieldState.isTouched}
            dirty={fieldState.isDirty}
            size={size}
            {...(hint ? { hint } : {})}
            {...(required ? { required } : {})}
            {...(orientation ? { orientation } : {})}
            {...(errorMessage === undefined ? {} : { errorMessage })}
          >
            <TagsInput
              {...tagsInputProps}
              inputRef={field.ref}
              aria-labelledby={labelId}
              {...(describedBy ? { "aria-describedby": describedBy } : {})}
              value={Array.isArray(field.value) ? (field.value as string[]) : []}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              invalid={fieldState.invalid}
              required={required ?? false}
              disabled={disabled}
              size={size}
            />
          </FieldFrame>
        );
      }}
    />
  );
};
