"use client";

import type { ReactNode, Ref } from "react";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { Minus, Plus } from "lucide-react";
import { cn } from "../../utils/cn";
import type { FieldSize } from "../FormField/field-types";
import { fieldControl, fieldInput } from "../FormField/field-styles";

/** The texts of the field. The design system has no i18n, so the caller supplies them. */
export interface NumberFieldLabels {
  /** Accessible name of the button that adds a step, e.g. "Increase quantity". */
  increment: string;
  /** Accessible name of the button that takes a step away, e.g. "Decrease quantity". */
  decrement: string;
}

export interface NumberFieldProps {
  /** The number, or null for an empty field. */
  value: number | null;
  /** Called with the new number as the person types or steps, and with null when the field is emptied. */
  onValueChange: (value: number | null) => void;
  labels: NumberFieldLabels;
  min?: number | undefined;
  max?: number | undefined;
  /** What the buttons and the up and down arrow keys change. Default 1. */
  step?: number | undefined;
  /** What Shift with the arrow keys (or Page Up and Page Down) change. Default 10. */
  largeStep?: number | undefined;
  /** How the number is written: `{ style: "currency", currency: "USD" }`, `{ maximumFractionDigits: 1 }`. */
  format?: Intl.NumberFormatOptions | undefined;
  /** The locale that writes and reads the number. The page's if omitted. */
  locale?: Intl.LocalesArgument | undefined;
  placeholder?: string | undefined;
  disabled?: boolean | undefined;
  readOnly?: boolean | undefined;
  /** Draws the box red and marks the input invalid for assistive technology. */
  invalid?: boolean | undefined;
  /** Marks the input required for assistive technology; the label shows the asterisk. */
  required?: boolean | undefined;
  /** "small" is the compact density. */
  size?: FieldSize | undefined;
  /** A decorative icon or unit at the start of the box. */
  contentBefore?: ReactNode | undefined;
  /** The field's name in a submitted form. */
  name?: string | undefined;
  /** For a `<label htmlFor>` that names the input. */
  id?: string | undefined;
  /** The accessible name of the input, for a number with no label element of its own. */
  "aria-label"?: string | undefined;
  /** The id of the element that names the input, such as a field's label. */
  "aria-labelledby"?: string | undefined;
  /** The field was left. */
  onBlur?: (() => void) | undefined;
  /** The `<input>`, for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLInputElement> | undefined;
  className?: string | undefined;
}

const STEP_BUTTON =
  "inline-flex w-9 shrink-0 cursor-pointer items-center justify-center self-stretch border-0 bg-transparent p-0 text-fg-secondary outline-none hover:bg-primary-pale hover:text-primary-text disabled:cursor-not-allowed disabled:text-fg-disabled disabled:hover:bg-transparent [&_svg]:size-3.5";

/**
 * A number input with a button at each end to step it. Typing is free and checked on leaving (a number out of
 * `min` and `max` snaps back), the up and down arrow keys step, and `format` and `locale` write the number the
 * way the user reads it. The number reads left to right in a right-to-left language too, while the buttons follow
 * the page. Inside a FormNumberField it is labelled and described by the field.
 */
export const NumberField = ({
  value,
  onValueChange,
  labels,
  min,
  max,
  step = 1,
  largeStep,
  format,
  locale,
  placeholder,
  disabled = false,
  readOnly = false,
  invalid = false,
  required = false,
  size = "medium",
  contentBefore,
  name,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  onBlur,
  inputRef,
  className,
}: NumberFieldProps) => (
  <BaseNumberField.Root
    value={value}
    onValueChange={(next) => {
      onValueChange(next);
    }}
    step={step}
    {...(min === undefined ? {} : { min })}
    {...(max === undefined ? {} : { max })}
    {...(largeStep === undefined ? {} : { largeStep })}
    {...(format ? { format } : {})}
    {...(locale === undefined ? {} : { locale })}
    {...(name ? { name } : {})}
    disabled={disabled}
    readOnly={readOnly}
    required={required}
    className={className}
  >
    <BaseNumberField.Group
      className={cn(fieldControl({ size }), "gap-0 overflow-hidden px-0")}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
    >
      <BaseNumberField.Decrement aria-label={labels.decrement} className={cn(STEP_BUTTON, "border-e border-line")}>
        <Minus aria-hidden="true" />
      </BaseNumberField.Decrement>
      {contentBefore ? (
        <span className="inline-flex shrink-0 ps-2.5 text-fg-tertiary [&_svg]:size-4">{contentBefore}</span>
      ) : null}
      <BaseNumberField.Input
        ref={inputRef}
        {...(id ? { id } : {})}
        // Set only when given: Base UI merges these over a Field's own, and undefined would clear the label and
        // invalid state a FormNumberField supplies.
        {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
        {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
        {...(invalid ? { "aria-invalid": true } : {})}
        aria-required={required || undefined}
        placeholder={placeholder}
        // A number reads left to right in a right-to-left language too: "-5" and "$1,234.50", not "5-".
        dir="ltr"
        className={cn(fieldInput, "px-2.5 text-center tabular-nums")}
        onBlur={onBlur}
      />
      <BaseNumberField.Increment aria-label={labels.increment} className={cn(STEP_BUTTON, "border-s border-line")}>
        <Plus aria-hidden="true" />
      </BaseNumberField.Increment>
    </BaseNumberField.Group>
  </BaseNumberField.Root>
);
