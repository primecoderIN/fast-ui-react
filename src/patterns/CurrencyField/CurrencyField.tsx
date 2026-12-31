"use client";

import { useState, type ComponentPropsWithoutRef, type FocusEvent, type Ref } from "react";
import { Field } from "@base-ui/react/field";
import { cn } from "../../utils/cn";
import { FieldFrame } from "../FormField/FieldFrame";
import { fieldControl, fieldInput } from "../FormField/field-styles";
import type { FieldOrientation, FieldSize } from "../FormField/field-types";
import { formatEditableNumber, parseLocaleNumber } from "./locale-number";

export interface CurrencyFieldProps extends Omit<
  ComponentPropsWithoutRef<"input">,
  "value" | "defaultValue" | "onChange" | "size" | "type" | "children" | "min" | "max"
> {
  /** Visible field label. */
  label: string;
  /** Numeric currency amount, or `null` when empty. Controlled: update from `onValueChange`. */
  value: number | null;
  /** Called with the parsed number or `null` when cleared. */
  onValueChange: (value: number | null) => void;
  /** ISO 4217 currency code shown beside the input and used to derive the currency symbol (default `"USD"`). */
  currency?: string | undefined;
  /** BCP 47 locale tag for formatting and parsing (e.g. `"en-US"`, `"de-DE"`, `"en-IN"`). Default `"en-US"`. */
  locale?: string | undefined;
  /** Number of decimal places to display and round to (`0`–`6`). Default `2`. */
  precision?: number | undefined;
  /** Minimum allowed value, clamped on blur. */
  min?: number | undefined;
  /** Maximum allowed value, clamped on blur. */
  max?: number | undefined;
  /** Allows negative monetary amounts when `true`. Default `false`. */
  allowNegative?: boolean | undefined;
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
  /** Ref forwarded to the underlying `<input>` element. */
  inputRef?: Ref<HTMLInputElement> | undefined;
}

const currencySymbolFor = (locale: string, currency: string): string => {
  try {
    const parts = new Intl.NumberFormat(locale, { style: "currency", currency }).formatToParts(0);
    return parts.find((part) => part.type === "currency")?.value ?? currency;
  } catch {
    return currency;
  }
};

const formatDisplayAmount = (value: number | null, locale: string, digits: number): string => {
  if (value === null || !Number.isFinite(value)) return "";
  try {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value);
  } catch {
    return value.toFixed(digits);
  }
};

const roundPrecision = (value: number, digits: number): number => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

/**
 * `Intl.NumberFormat`-backed currency and money input displaying locale-formatted amounts on blur, raw
 * locale-aware numeric editing on focus, RTL-safe `dir="ltr"` input, and optional min/max clamping. Bound to
 * react-hook-form as `FormCurrencyField`.
 */
export const CurrencyField = ({
  label,
  value,
  onValueChange,
  currency = "USD",
  locale = "en-US",
  precision = 2,
  min,
  max,
  allowNegative = false,
  hint,
  errorMessage,
  successMessage,
  invalid = false,
  required,
  size = "medium",
  orientation,
  hideLabel = false,
  inputRef,
  name,
  disabled = false,
  readOnly = false,
  className,
  onFocus,
  onBlur,
  ...inputProps
}: CurrencyFieldProps) => {
  const [editingText, setEditingText] = useState<string | null>(null);
  const digits = Math.max(0, Math.min(6, Math.trunc(precision)));
  const isInvalid = invalid || errorMessage !== undefined;
  const isConfirmed = !isInvalid && successMessage !== undefined;
  const symbol = currencySymbolFor(locale, currency);
  const shownText = editingText ?? formatDisplayAmount(value, locale, digits);

  const clampAndCommit = (parsed: number) => {
    let next = allowNegative ? parsed : Math.max(0, parsed);
    if (min !== undefined) next = Math.max(min, next);
    if (max !== undefined) next = Math.min(max, next);
    onValueChange(roundPrecision(next, digits));
  };

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    if (!readOnly && !disabled) {
      setEditingText(value === null ? "" : formatEditableNumber(value, locale, digits));
    }
    onFocus?.(event);
  };

  const handleValueChange = (raw: string) => {
    if (readOnly || disabled) return;
    setEditingText(raw);
    const trimmed = raw.trim();
    if (trimmed === "" || trimmed === "-" || trimmed === "." || trimmed === ",") {
      onValueChange(null);
      return;
    }
    const parsed = parseLocaleNumber(raw, locale);
    if (parsed !== null) {
      if (!allowNegative && parsed < 0) return;
      onValueChange(roundPrecision(parsed, digits));
    }
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    const raw = editingText;
    setEditingText(null);
    if (raw !== null && !readOnly && !disabled) {
      const trimmed = raw.trim();
      if (trimmed === "" || trimmed === "-" || trimmed === "." || trimmed === ",") {
        onValueChange(null);
      } else {
        const parsed = parseLocaleNumber(raw, locale);
        if (parsed !== null) clampAndCommit(parsed);
      }
    }
    onBlur?.(event);
  };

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
          <span aria-hidden="true" className="shrink-0 font-medium text-fg-tertiary select-none">
            {symbol}
          </span>
          <Field.Control
            {...inputProps}
            ref={inputRef}
            type="text"
            dir="ltr"
            inputMode="decimal"
            className={cn(fieldInput, "tabular-nums")}
            disabled={disabled}
            readOnly={readOnly}
            aria-required={required || undefined}
            value={shownText}
            onFocus={handleFocus}
            onValueChange={handleValueChange}
            onBlur={handleBlur}
          />
          <span aria-hidden="true" className="shrink-0 text-micro font-semibold text-fg-tertiary select-none">
            {currency}
          </span>
        </div>
      </FieldFrame>
    </div>
  );
};
