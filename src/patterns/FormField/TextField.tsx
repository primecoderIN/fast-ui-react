"use client";

import { useState, type ComponentPropsWithoutRef, type ReactNode, type Ref } from "react";
import { Field } from "@base-ui/react/field";
import { CircleCheck, Eye, EyeOff } from "lucide-react";
import { Button } from "../../components/Button/Button";
import { FieldFrame } from "./FieldFrame";
import type { FieldOrientation, FieldSize } from "./field-types";
import { fieldControl, fieldInput } from "./field-styles";

interface PasswordToggleLabels {
  show: string;
  hide: string;
}

export interface TextFieldProps extends Omit<
  ComponentPropsWithoutRef<"input">,
  "value" | "defaultValue" | "onChange" | "size" | "children"
> {
  label: string;
  /** The text in the field. */
  value: string;
  /** Called with the new text as the person types. A change `acceptInput` refuses never arrives. */
  onValueChange: (value: string) => void;
  hint?: string | undefined;
  /** The validation message, in the user's language: shown in red under the field, which it marks invalid. */
  errorMessage?: string | undefined;
  /** Marks the field invalid without a message to show. */
  invalid?: boolean | undefined;
  /**
   * Shown in green, with a check, while the field is valid: a confirmation such as "Name is available". The
   * caller decides when it applies; FormTextField shows it once the field has been left with a valid value.
   */
  successMessage?: string | undefined;
  required?: boolean | undefined;
  /** "small" is the compact density; "large" is for sign-in style screens. */
  size?: FieldSize | undefined;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /**
   * Keep the label out of the layout and give it to assistive technology only.
   * For inputs whose meaning is clear from a placeholder or their neighbours.
   */
  hideLabel?: boolean | undefined;
  /** Content inside the box, before and after the text. Decorative icons, units. */
  contentBefore?: ReactNode | undefined;
  contentAfter?: ReactNode | undefined;
  /** Adds a show/hide button when type is "password". Texts come from the caller. */
  passwordToggleLabels?: PasswordToggleLabels | undefined;
  /**
   * Keystroke filter: a change is ignored when this returns false for the new
   * value, so the field never holds invalid text (e.g. numeric masks).
   */
  acceptInput?: ((value: string) => boolean) | undefined;
  /** The `<input>`, e.g. for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLInputElement> | undefined;
}

/**
 * A labelled text input with the design system's hint, error and confirmation. It is controlled: it shows
 * `value` and reports each change through `onValueChange`. Bound to react-hook-form, it is FormTextField.
 */
export const TextField = ({
  label,
  value,
  onValueChange,
  hint,
  errorMessage,
  invalid = false,
  successMessage,
  required,
  acceptInput,
  passwordToggleLabels,
  contentBefore,
  contentAfter,
  orientation,
  inputRef,
  name,
  hideLabel = false,
  size = "medium",
  type = "text",
  disabled = false,
  ...inputProps
}: TextFieldProps) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const isPassword = type === "password";
  const isInvalid = invalid || errorMessage !== undefined;
  const isConfirmed = !isInvalid && successMessage !== undefined;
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
    <FieldFrame
      label={label}
      hideLabel={hideLabel}
      disabled={disabled}
      invalid={isInvalid}
      size={size}
      {...(name ? { name } : {})}
      {...(hint ? { hint } : {})}
      {...(required ? { required } : {})}
      {...(orientation ? { orientation } : {})}
      {...(errorMessage === undefined ? {} : { errorMessage })}
      {...(isConfirmed ? { successMessage } : {})}
    >
      <div
        className={fieldControl({ size })}
        data-invalid={isInvalid || undefined}
        data-success={isConfirmed || undefined}
        data-disabled={disabled || undefined}
      >
        {contentBefore}
        <Field.Control
          {...inputProps}
          ref={inputRef}
          className={fieldInput}
          disabled={disabled}
          aria-required={required || undefined}
          value={value}
          onValueChange={(next) => {
            if (acceptInput && !acceptInput(next)) return;
            onValueChange(next);
          }}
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
};
