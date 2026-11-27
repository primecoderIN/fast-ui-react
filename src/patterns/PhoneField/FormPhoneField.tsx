"use client";

import {
  Controller,
  type Control,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { toErrorText } from "../FormField/error-message";
import { PhoneField, type PhoneFieldProps } from "./PhoneField";

export type { PhoneCountry, PhoneFieldLabels } from "./PhoneField";

export interface FormPhoneFieldProps<TValues extends FieldValues>
  extends Omit<PhoneFieldProps, "name" | "value" | "onValueChange" | "onBlur" | "errorMessage" | "invalid" | "inputRef"> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  /**
   * react-hook-form validation rules, for forms that do not use a schema resolver (e.g. `{ required: "namespace:key" }`):
   * the message is shown as the field's error, through `formatError`.
   */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: ((message: string) => string) | undefined;
}

/**
 * A PhoneField bound to a react-hook-form string field holding the number in E.164:
 * the calling code and the digits with nothing between, e.g. "+12025550123"
 * (`joinPhone` and `splitPhone` convert it). A searchable calling-code picker and a digits-only
 * number share one box. The box is always left to right: numbers read that way
 * in a right-to-left language too.
 */
export const FormPhoneField = <TValues extends FieldValues>({
  control,
  name,
  rules,
  formatError,
  maxDigits = 13,
  disabled = false,
  size = "medium",
  ...phoneProps
}: FormPhoneFieldProps<TValues>) => (
  <Controller
    control={control}
    name={name}
    {...(rules ? { rules } : {})}
    render={({ field, fieldState }) => {
      const errorMessage = toErrorText(fieldState.error?.message, formatError);

      return (
        <PhoneField
          {...phoneProps}
          maxDigits={maxDigits}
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
