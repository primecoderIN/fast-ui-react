"use client";

import { useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import {
  Controller,
  type Control,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { Field } from "@base-ui/react/field";
import { CircleCheck, Eye, EyeOff } from "lucide-react";
import { Button } from "../../components/Button/Button";
import { toErrorText } from "./error-message";
import { FieldFrame } from "./FieldFrame";
import type { FieldOrientation, FieldSize } from "./field-types";
import { fieldControl, fieldInput } from "./field-styles";

interface PasswordToggleLabels {
  show: string;
  hide: string;
}

export interface FormTextFieldProps<TValues extends FieldValues>
  extends Omit<
    ComponentPropsWithoutRef<"input">,
    "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "size" | "children"
  > {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  hint?: string;
  /**
   * Shown in green, with a check, once the field has been left with a value
   * that passes validation. For confirmations such as "Name is available".
   */
  successMessage?: string;
  required?: boolean;
  /** "small" is the compact density; "large" is for sign-in style screens. */
  size?: FieldSize;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation;
  /**
   * Keep the label out of the layout and give it to assistive technology only.
   * For inputs whose meaning is clear from a placeholder or their neighbours.
   */
  hideLabel?: boolean;
  /** Content inside the box, before and after the text. Decorative icons, units. */
  contentBefore?: ReactNode;
  contentAfter?: ReactNode;
  /**
   * react-hook-form validation rules, for forms that do not use a schema
   * resolver (e.g. `{ required: "namespace:key" }`).
   */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"];
  /**
   * Validation messages are i18n keys. This turns the stored message into
   * display text; without it the message is shown as is.
   */
  formatError?: (message: string) => string;
  /** Adds a show/hide button when type is "password". Texts come from the caller. */
  passwordToggleLabels?: PasswordToggleLabels;
  /**
   * Keystroke filter: a change is ignored when this returns false for the new
   * value, so the field never holds invalid text (e.g. numeric masks).
   */
  acceptInput?: (value: string) => boolean;
}

/** A labelled text input bound to react-hook-form, with consistent error display. */
export const FormTextField = <TValues extends FieldValues>({
  control,
  name,
  label,
  hint,
  successMessage,
  required,
  rules,
  formatError,
  passwordToggleLabels,
  acceptInput,
  contentBefore,
  contentAfter,
  orientation,
  hideLabel = false,
  size = "medium",
  type = "text",
  disabled = false,
  ...inputProps
}: FormTextFieldProps<TValues>) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const isPassword = type === "password";
  const toggle =
    isPassword && passwordToggleLabels ? (
      <Button
        variant="subtle"
        size="small"
        className="-me-1.5"
        aria-label={isRevealed ? passwordToggleLabels.hide : passwordToggleLabels.show}
        icon={isRevealed ? <EyeOff /> : <Eye />}
        onClick={() => {
          setIsRevealed((previous) => !previous);
        }}
      />
    ) : null;
  const after = toggle ?? contentAfter;

  return (
    <Controller
      control={control}
      name={name}
      {...(rules ? { rules } : {})}
      render={({ field, fieldState }) => {
        const errorMessage = toErrorText(fieldState.error?.message, formatError);
        const isConfirmed =
          errorMessage === undefined &&
          successMessage !== undefined &&
          fieldState.isTouched &&
          typeof field.value === "string" &&
          field.value !== "";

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
            {...(hint ? { hint } : {})}
            {...(required ? { required } : {})}
            {...(orientation ? { orientation } : {})}
            {...(errorMessage === undefined ? {} : { errorMessage })}
            {...(isConfirmed ? { successMessage } : {})}
          >
            <div
              className={fieldControl({ size })}
              data-invalid={fieldState.invalid || undefined}
              data-success={isConfirmed || undefined}
              data-disabled={disabled || undefined}
            >
              {contentBefore}
              <Field.Control
                {...inputProps}
                ref={field.ref}
                className={fieldInput}
                disabled={disabled}
                aria-required={required || undefined}
                value={field.value == null ? "" : String(field.value)}
                onValueChange={(value) => {
                  if (acceptInput && !acceptInput(value)) return;
                  field.onChange(value);
                }}
                onBlur={field.onBlur}
                type={isPassword && isRevealed ? "text" : type}
              />
              {isConfirmed ? (
                <span className="inline-flex shrink-0 text-success-solid [&_svg]:size-3.5">
                  <CircleCheck aria-hidden="true" />
                </span>
              ) : null}
              {after}
            </div>
          </FieldFrame>
        );
      }}
    />
  );
};
