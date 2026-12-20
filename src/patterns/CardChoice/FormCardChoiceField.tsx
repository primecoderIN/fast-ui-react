"use client";

import { Controller, type Control, type ControllerProps, type FieldPath, type FieldValues } from "react-hook-form";
import { toErrorText } from "../FormField/error-message";
import { FieldFrame } from "../FormField/FieldFrame";
import type { FieldOrientation } from "../FormField/field-types";
import { useFieldIds } from "../FormField/use-field-ids";
import { CardChoice, type CardChoiceOption } from "./CardChoice";

export type { CardChoiceOption } from "./CardChoice";

export interface FormCardChoiceFieldProps<TValues extends FieldValues> {
  /** Control returned by `useForm()`. */
  control: Control<TValues>;
  /** Path to the `string` (single) or `string[]` (`multiple`) field. */
  name: FieldPath<TValues>;
  /** Visible field label. */
  label: string;
  /** Selectable card options, in display order. */
  options: readonly CardChoiceOption[];
  /** Allow choosing multiple cards (`string[]` value) instead of one (`string` value). Defaults to `false`. */
  multiple?: boolean | undefined;
  /** Grid columns on wider screens (`1`, `2`, or `3`). Defaults to `1`. */
  columns?: 1 | 2 | 3 | undefined;
  /** Optional helper text shown beneath the cards. */
  hint?: string | undefined;
  /** Displays the required indicator and sets `aria-required`. */
  required?: boolean | undefined;
  /** Disables all card options. */
  disabled?: boolean | undefined;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /** Keep the label for assistive technology only. */
  hideLabel?: boolean | undefined;
  /** react-hook-form validation rules for forms without a schema resolver. */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
  /** Extra classes for the card grid. */
  className?: string | undefined;
}

/**
 * A CardChoice in a field, bound to react-hook-form. Holds a `string` by default or `string[]` when `multiple` is
 * true.
 */
export const FormCardChoiceField = <TValues extends FieldValues>({
  control,
  name,
  label,
  options,
  multiple = false,
  columns = 1,
  hint,
  required,
  disabled = false,
  orientation,
  hideLabel = false,
  rules,
  formatError,
  className,
}: FormCardChoiceFieldProps<TValues>) => {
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
            triggerLabel
            labelId={labelId}
            messageIds={messageIds}
            {...(hint ? { hint } : {})}
            {...(required ? { required } : {})}
            {...(orientation ? { orientation } : {})}
            {...(errorMessage === undefined ? {} : { errorMessage })}
          >
            {multiple ? (
              <CardChoice
                multiple
                options={options}
                columns={columns}
                value={Array.isArray(field.value) ? (field.value as string[]) : []}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                inputRef={field.ref}
                name={field.name}
                disabled={disabled}
                invalid={fieldState.invalid}
                required={required}
                aria-labelledby={labelId}
                {...(describedBy ? { "aria-describedby": describedBy } : {})}
                className={className}
              />
            ) : (
              <CardChoice
                options={options}
                columns={columns}
                value={field.value == null ? "" : String(field.value)}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                inputRef={field.ref}
                name={field.name}
                disabled={disabled}
                invalid={fieldState.invalid}
                required={required}
                aria-labelledby={labelId}
                {...(describedBy ? { "aria-describedby": describedBy } : {})}
                className={className}
              />
            )}
          </FieldFrame>
        );
      }}
    />
  );
};
