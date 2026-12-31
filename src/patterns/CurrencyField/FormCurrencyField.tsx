"use client";

import { Controller, type Control, type ControllerProps, type FieldPath, type FieldValues } from "react-hook-form";
import { toErrorText } from "../FormField/error-message";
import { CurrencyField, type CurrencyFieldProps } from "./CurrencyField";

export interface FormCurrencyFieldProps<TValues extends FieldValues> extends Omit<
  CurrencyFieldProps,
  "name" | "value" | "onValueChange" | "onBlur" | "errorMessage" | "invalid" | "inputRef"
> {
  /** The react-hook-form `control` from `useForm()`. */
  control: Control<TValues>;
  /** The field's name in the react-hook-form values. */
  name: FieldPath<TValues>;
  /**
   * react-hook-form validation rules, for forms that do not use a schema resolver: the message is shown as the
   * field's error through `formatError`.
   */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/**
 * A `CurrencyField` bound to a react-hook-form numeric field (`number | null`), displaying locale-formatted
 * currency on blur and raw locale-aware digits on focus.
 */
export const FormCurrencyField = <TValues extends FieldValues>({
  control,
  name,
  rules,
  formatError,
  disabled = false,
  size = "medium",
  ...currencyProps
}: FormCurrencyFieldProps<TValues>) => (
  <Controller
    control={control}
    name={name}
    {...(rules ? { rules } : {})}
    render={({ field, fieldState }) => {
      const errorMessage = toErrorText(fieldState.error?.message, formatError);

      return (
        <CurrencyField
          {...currencyProps}
          disabled={disabled}
          size={size}
          name={field.name}
          inputRef={field.ref}
          value={typeof field.value === "number" ? field.value : null}
          onValueChange={field.onChange}
          onBlur={field.onBlur}
          invalid={fieldState.invalid}
          {...(errorMessage === undefined ? {} : { errorMessage })}
        />
      );
    }}
  />
);
