"use client";

import { useState, type ComponentPropsWithoutRef, type Ref } from "react";
import { Field } from "@base-ui/react/field";
import { Check, Circle, Eye, EyeOff } from "lucide-react";
import { Button } from "../../components/Button/Button";
import { cn } from "../../utils/cn";
import { FieldFrame } from "../FormField/FieldFrame";
import { fieldControl, fieldInput } from "../FormField/field-styles";
import type { FieldOrientation, FieldSize } from "../FormField/field-types";
import {
  DEFAULT_PASSWORD_RULES,
  evaluatePasswordStrength,
  type PasswordRule,
  type PasswordStrengthLevel,
} from "./password-strength";

/** Accessible labels for the visibility toggle and the four strength levels. */
export interface PasswordFieldLabels {
  /** Accessible name of the visibility button while masked, e.g. `"Show password"`. */
  showPassword: string;
  /** Accessible name of the visibility button while revealed, e.g. `"Hide password"`. */
  hidePassword: string;
  /** Localized names for each non-empty strength tier (`weak`, `fair`, `good`, `strong`). */
  strengthLevels: Record<Exclude<PasswordStrengthLevel, "empty">, string>;
}

/** Ready-made English labels for `PasswordField`. Pass a translated `labels` object for other languages. */
export const ENGLISH_PASSWORD_LABELS: PasswordFieldLabels = {
  showPassword: "Show password",
  hidePassword: "Hide password",
  strengthLevels: {
    weak: "Weak",
    fair: "Fair",
    good: "Good",
    strong: "Strong",
  },
};

const SEGMENTS = [1, 2, 3, 4] as const;

const STRENGTH_BAR_TONE: Record<Exclude<PasswordStrengthLevel, "empty">, string> = {
  weak: "bg-error-solid",
  fair: "bg-warning-solid",
  good: "bg-info-solid",
  strong: "bg-success-solid",
};

const STRENGTH_TEXT_TONE: Record<Exclude<PasswordStrengthLevel, "empty">, string> = {
  weak: "text-error-text",
  fair: "text-warning-text",
  good: "text-info-text",
  strong: "text-success-text",
};

export interface PasswordFieldProps extends Omit<
  ComponentPropsWithoutRef<"input">,
  "value" | "defaultValue" | "onChange" | "size" | "type" | "children"
> {
  /** Visible field label. */
  label: string;
  /** Current password value. Controlled: update from `onValueChange`. */
  value: string;
  /** Called with the updated password text as the user types. */
  onValueChange: (value: string) => void;
  /** Helper text displayed below the control. */
  hint?: string | undefined;
  /** Validation error message displayed in red below the control. */
  errorMessage?: string | undefined;
  /** Confirmation text displayed in green when there is no error. */
  successMessage?: string | undefined;
  /** Marks the field invalid even when `errorMessage` is omitted. */
  invalid?: boolean | undefined;
  /** Marks the field required with an indicator and `aria-required`. */
  required?: boolean | undefined;
  /** Control density (`"small"`, `"medium"`, or `"large"`). */
  size?: FieldSize | undefined;
  /** Places the label above (`"vertical"`) or beside (`"horizontal"`) the control. */
  orientation?: FieldOrientation | undefined;
  /** Keeps the label for assistive technology only while hiding it visually. */
  hideLabel?: boolean | undefined;
  /** Password policy rules evaluated for the strength meter and checklist. */
  rules?: readonly PasswordRule[] | undefined;
  /** Shows the 4-segment strength meter and live strength text below the input. Default `true`. */
  showStrength?: boolean | undefined;
  /** Shows the per-rule policy checklist below the strength meter. Default `true`. */
  showRules?: boolean | undefined;
  /** Accessible labels for the show/hide button and strength tiers. Defaults to `ENGLISH_PASSWORD_LABELS`. */
  labels?: PasswordFieldLabels | undefined;
  /** Ref forwarded to the underlying `<input>` element (e.g. for focusing on validation failure). */
  inputRef?: Ref<HTMLInputElement> | undefined;
}

/**
 * Password field with a visibility reveal toggle, live 4-segment strength meter, customizable policy checklist,
 * and full ARIA wiring. Controlled via `value` and `onValueChange`; bound to react-hook-form as `FormPasswordField`.
 */
export const PasswordField = ({
  label,
  value,
  onValueChange,
  hint,
  errorMessage,
  successMessage,
  invalid = false,
  required,
  size = "medium",
  orientation,
  hideLabel = false,
  rules = DEFAULT_PASSWORD_RULES,
  showStrength = true,
  showRules = true,
  labels = ENGLISH_PASSWORD_LABELS,
  inputRef,
  name,
  autoComplete = "new-password",
  disabled = false,
  readOnly = false,
  className,
  ...inputProps
}: PasswordFieldProps) => {
  const [revealed, setRevealed] = useState(false);
  const isInvalid = invalid || errorMessage !== undefined;
  const isConfirmed = !isInvalid && successMessage !== undefined;
  const strength = evaluatePasswordStrength(value, rules);

  return (
    <div className={cn("w-full", className)}>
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
          <Field.Control
            {...inputProps}
            ref={inputRef}
            className={fieldInput}
            type={revealed ? "text" : "password"}
            autoComplete={autoComplete}
            disabled={disabled}
            readOnly={readOnly}
            aria-required={required || undefined}
            value={value}
            onValueChange={(next) => {
              if (readOnly || disabled) return;
              onValueChange(next);
            }}
          />
          <Button
            variant="subtle"
            size="small"
            className="-me-1.5"
            disabled={disabled}
            aria-pressed={revealed}
            aria-label={revealed ? labels.hidePassword : labels.showPassword}
            icon={revealed ? <EyeOff /> : <Eye />}
            onMouseDown={(event) => {
              event.preventDefault();
            }}
            onClick={() => {
              setRevealed((previous) => !previous);
            }}
          />
        </div>
      </FieldFrame>

      {showStrength ? (
        <div className="mt-2 flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {SEGMENTS.map((segment) => (
              <span
                key={segment}
                className={cn(
                  "h-1.5 flex-1 rounded-pill transition-colors duration-150",
                  strength.score >= segment && strength.level !== "empty"
                    ? STRENGTH_BAR_TONE[strength.level]
                    : "bg-line-subtle",
                )}
              />
            ))}
          </div>
          {strength.level !== "empty" ? (
            <span aria-live="polite" className={cn("text-micro font-medium", STRENGTH_TEXT_TONE[strength.level])}>
              {labels.strengthLevels[strength.level]}
            </span>
          ) : null}
        </div>
      ) : null}

      {showRules && strength.results.length > 0 ? (
        <ul className="m-0 mt-2 flex list-none flex-col gap-1 p-0">
          {strength.results.map((rule) => (
            <li
              key={rule.id}
              className={cn(
                "flex items-center gap-1.5 text-caption transition-colors",
                rule.passed ? "text-success-text" : "text-fg-tertiary",
              )}
            >
              {rule.passed ? (
                <Check aria-hidden="true" className="size-3.5 shrink-0" />
              ) : (
                <Circle aria-hidden="true" className="size-3.5 shrink-0" />
              )}
              <span>{rule.label}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};
