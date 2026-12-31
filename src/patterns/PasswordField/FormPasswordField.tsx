"use client";

import { Controller, type Control, type ControllerProps, type FieldPath, type FieldValues } from "react-hook-form";
import { toErrorText } from "../FormField/error-message";
import { PasswordField, type PasswordFieldProps } from "./PasswordField";

export type { PasswordFieldLabels } from "./PasswordField";
export type { PasswordRule, PasswordStrengthLevel, PasswordStrengthResult } from "./password-strength";

export interface FormPasswordFieldProps<TValues extends FieldValues> extends Omit<
  PasswordFieldProps,
  "name" | "value" | "onValueChange" | "onBlur" | "errorMessage" | "invalid" | "inputRef" | "rules"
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
  /** Password policy rules for the strength meter and checklist. */
  passwordRules?: PasswordFieldProps["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/**
 * A `PasswordField` bound to a react-hook-form string field, with visibility toggle, live 4-segment strength
 * meter, and customizable policy checklist.
 */
export const FormPasswordField = <TValues extends FieldValues>({
  control,
  name,
  rules,
  passwordRules,
  formatError,
  disabled = false,
  size = "medium",
  ...passwordProps
}: FormPasswordFieldProps<TValues>) => (
  <Controller
    control={control}
    name={name}
    {...(rules ? { rules } : {})}
    render={({ field, fieldState }) => {
      const errorMessage = toErrorText(fieldState.error?.message, formatError);

      return (
        <PasswordField
          {...passwordProps}
          {...(passwordRules === undefined ? {} : { rules: passwordRules })}
          disabled={disabled}
          size={size}
          name={field.name}
          inputRef={field.ref}
          value={typeof field.value === "string" ? field.value : ""}
          onValueChange={field.onChange}
          onBlur={field.onBlur}
          invalid={fieldState.invalid}
          {...(errorMessage === undefined ? {} : { errorMessage })}
        />
      );
    }}
  />
);
