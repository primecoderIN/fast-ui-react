"use client";

import { forwardRef, useId, useState, type Ref } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { Field } from "@base-ui/react/field";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import { FieldFrame } from "../FormField/FieldFrame";
import type { FieldOrientation, FieldSize } from "../FormField/field-types";
import { fieldControl, fieldInput } from "../FormField/field-styles";
import { joinPhone, readInternationalPhone, splitPhone } from "./phone-value";

/** A choice in the calling-code list. Several countries share a code, so `code` tells them apart. */
export interface PhoneCountry {
  /** A unique key, e.g. the ISO country code "GB". */
  code: string;
  /** With the plus sign, e.g. "+44". */
  dialCode: string;
  /** The country's name, as shown. */
  label: string;
  /** Lower-case text the search also matches, e.g. the name in another language. */
  searchText?: string | undefined;
}

/** The texts of the field. The design system has no i18n, so the caller supplies them. */
export interface PhoneFieldLabels {
  /** Accessible name of the calling-code input. */
  countryCode: string;
  /** Shown when the typed text matches no country. */
  noMatches: string;
}

export interface PhoneFieldProps {
  label: string;
  /**
   * The number in E.164: the calling code and the digits with nothing between, e.g. "+12025550123"
   * (`joinPhone` and `splitPhone` convert it). An empty string for none.
   */
  value: string;
  /** Called with the new number in E.164, or "" when the digits are cleared. */
  onValueChange: (value: string) => void;
  countries: readonly PhoneCountry[];
  /** The calling code shown while no number has been entered. */
  defaultDialCode: string;
  labels: PhoneFieldLabels;
  /** The field's name in a submitted form. */
  name?: string | undefined;
  placeholder?: string | undefined;
  /** The most digits the number takes. */
  maxDigits?: number | undefined;
  hint?: string | undefined;
  /** The validation message, in the user's language: shown in red under the field, which it marks invalid. */
  errorMessage?: string | undefined;
  /** Marks the field invalid without a message to show. */
  invalid?: boolean | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  size?: FieldSize | undefined;
  orientation?: FieldOrientation | undefined;
  /** The calling code or the number was left. */
  onBlur?: (() => void) | undefined;
  /** The number's `<input>`, e.g. for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLInputElement> | undefined;
}

/**
 * A phone number: a searchable calling-code picker and a digits-only number in one box, holding the number in
 * E.164. The box is always left to right: numbers read that way in a right-to-left language too. A number pasted
 * with its calling code ("+44 7700 900123") sets the code as well as the digits. It is controlled: it shows `value`
 * and reports each change through `onValueChange`; clearing the digits keeps the calling code shown. Bound to
 * react-hook-form, it is FormPhoneField.
 */
export const PhoneField = ({
  label,
  value,
  onValueChange,
  countries,
  defaultDialCode,
  labels,
  name,
  placeholder,
  hint,
  errorMessage,
  required,
  orientation,
  onBlur,
  inputRef,
  invalid = false,
  maxDigits = 13,
  disabled = false,
  size = "medium",
}: PhoneFieldProps) => {
  const isInvalid = invalid || errorMessage !== undefined;

  return (
    <FieldFrame
      label={label}
      disabled={disabled}
      invalid={isInvalid}
      size={size}
      {...(name ? { name } : {})}
      {...(hint ? { hint } : {})}
      {...(required ? { required } : {})}
      {...(orientation ? { orientation } : {})}
      {...(errorMessage === undefined ? {} : { errorMessage })}
    >
      <PhoneControl
        ref={inputRef}
        value={value}
        onChange={onValueChange}
        {...(onBlur ? { onBlur } : {})}
        invalid={isInvalid}
        required={required ?? false}
        disabled={disabled}
        countries={countries}
        defaultDialCode={defaultDialCode}
        labels={labels}
        maxDigits={maxDigits}
        size={size}
        {...(placeholder ? { placeholder } : {})}
      />
    </FieldFrame>
  );
};

interface PhoneControlProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: (() => void) | undefined;
  invalid: boolean;
  /** Marks the number input required for assistive technology; the label shows the asterisk. */
  required: boolean;
  disabled: boolean;
  countries: readonly PhoneCountry[];
  defaultDialCode: string;
  labels: PhoneFieldLabels;
  maxDigits: number;
  size: FieldSize;
  placeholder?: string | undefined;
}

const PhoneControl = forwardRef<HTMLInputElement, PhoneControlProps>(
  (
    {
      value,
      onChange,
      onBlur,
      invalid,
      required,
      disabled,
      countries,
      defaultDialCode,
      labels,
      maxDigits,
      size,
      placeholder,
    },
    ref,
  ) => {
    // null means "show the chosen calling code"; a string is what the user is typing to search.
    const [typed, setTyped] = useState<string | null>(null);
    // The country picked while no number exists yet (the value then carries no code to remember it by).
    const [pickedCode, setPickedCode] = useState<string | null>(null);
    // Inside a Field, Base UI labels every control with the field's label through aria-labelledby, which
    // outranks aria-label. The calling-code input points aria-labelledby at its own text instead, so it is
    // announced (and found by its label) as the calling code, not as a second control named after the field.
    const countryCodeLabelId = useId();

    const { dialCode: valueDialCode, digits } = splitPhone(
      value,
      countries.map((country) => country.dialCode),
    );
    const picked = countries.find((country) => country.code === pickedCode);
    const dialCode = valueDialCode || picked?.dialCode || defaultDialCode;
    // A shared code (+1, +44) shows the country that was picked, else the first with it.
    const selected =
      countries.find((country) => country.code === pickedCode && country.dialCode === dialCode) ??
      countries.find((country) => country.dialCode === dialCode) ??
      null;

    const query = (typed ?? "").trim().toLowerCase();
    const codeQuery = query.replace(/^\+/, "");
    const visible = query
      ? countries.filter(
          (country) =>
            country.label.toLowerCase().includes(query) ||
            country.searchText?.includes(query) === true ||
            country.dialCode.replace("+", "").startsWith(codeQuery),
        )
      : countries;

    return (
      <div
        dir="ltr"
        className={cn(fieldControl({ size }), "gap-0 ps-0")}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
      >
        <span id={countryCodeLabelId} hidden>
          {labels.countryCode}
        </span>
        <Combobox.Root
          // The list is already filtered above, so Base UI's own filter is off.
          items={visible}
          filter={null}
          value={selected}
          onValueChange={(next) => {
            if (!next) return;
            setPickedCode(next.code);
            if (digits) onChange(joinPhone(next.dialCode, digits));
          }}
          inputValue={typed ?? dialCode}
          onInputValueChange={(next, details) => {
            // Choosing an item also rewrites the input to its label; only typing is a search.
            if (details.reason === "input-change") setTyped(next);
          }}
          onOpenChange={(open) => {
            if (!open) setTyped(null);
          }}
          itemToStringLabel={(country) => country.dialCode}
          isItemEqualToValue={(a, b) => a.code === b.code}
          disabled={disabled}
        >
          <Combobox.InputGroup className="flex w-27 shrink-0 items-center gap-1 self-stretch border-e border-line ps-3 pe-1.5">
            <Combobox.Input
              aria-labelledby={countryCodeLabelId}
              className={cn(fieldInput, "text-body-sm font-medium")}
              autoComplete="off"
              // The input shows the chosen code; select it so typing replaces it instead of extending it.
              onFocus={(event) => {
                event.currentTarget.select();
              }}
              onBlur={onBlur}
            />
            {/*
              A mouse affordance only: the input is the keyboard and screen reader control. An undefined
              aria-labelledby clears the field's label that Base UI gives it, so that label names the number
              input alone.
            */}
            <Combobox.Trigger
              className="inline-flex w-4 shrink-0 cursor-pointer items-center justify-center self-stretch border-0 bg-transparent p-0 text-fg-secondary outline-none disabled:cursor-not-allowed [&_svg]:size-3.5"
              aria-hidden="true"
              aria-labelledby={undefined}
              tabIndex={-1}
            >
              <ChevronDown />
            </Combobox.Trigger>
          </Combobox.InputGroup>
          <Combobox.Portal>
            <Combobox.Positioner className={popup.positioner} sideOffset={6} align="start">
              {/* Long (every country), so it is a scrolling list of about eight rows, not the whole screen. */}
              <Combobox.Popup
                className={cn(popup.popup, "max-h-[min(20rem,var(--available-height))] w-72 max-w-(--available-width)")}
              >
                <Combobox.Empty className="px-2 py-1.5 text-body-sm text-fg-secondary empty:hidden">
                  {labels.noMatches}
                </Combobox.Empty>
                {/* The list of calling codes is announced under the same name as the input that opens it. */}
                <Combobox.List aria-labelledby={countryCodeLabelId}>
                  {(country: PhoneCountry) => (
                    <Combobox.Item key={country.code} value={country} className={cn(popup.item, "gap-2")}>
                      <span className={popup.indicator}>
                        <Combobox.ItemIndicator>
                          <Check aria-hidden="true" />
                        </Combobox.ItemIndicator>
                      </span>
                      <span dir="ltr" className="w-12 shrink-0 text-fg-secondary tabular-nums">
                        {country.dialCode}
                      </span>
                      <span className="min-w-0 truncate">{country.label}</span>
                    </Combobox.Item>
                  )}
                </Combobox.List>
              </Combobox.Popup>
            </Combobox.Positioner>
          </Combobox.Portal>
        </Combobox.Root>
        <Field.Control
          ref={ref}
          className={cn(fieldInput, "ps-3")}
          type="text"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder={placeholder}
          disabled={disabled}
          aria-required={required || undefined}
          value={digits}
          onValueChange={(next) => {
            const onlyDigits = next.replace(/\D/g, "").slice(0, maxDigits);
            // An empty value carries no calling code, so the one shown is remembered here; otherwise it would go
            // back to `defaultDialCode` and the next digits typed would join that.
            if (!onlyDigits) setPickedCode(selected?.code ?? null);
            onChange(onlyDigits ? joinPhone(dialCode, onlyDigits) : "");
          }}
          onPaste={(event) => {
            // A pasted number with its own calling code ("+44 7700 900123") replaces the whole number, code and all.
            const pasted = readInternationalPhone(
              event.clipboardData.getData("text/plain"),
              countries.map((country) => country.dialCode),
            );
            if (!pasted) return;
            event.preventDefault();
            const country =
              countries.find((option) => option.code === selected?.code && option.dialCode === pasted.dialCode) ??
              countries.find((option) => option.dialCode === pasted.dialCode);
            setPickedCode(country?.code ?? null);
            const pastedDigits = pasted.digits.slice(0, maxDigits);
            onChange(pastedDigits ? joinPhone(pasted.dialCode, pastedDigits) : "");
          }}
          onBlur={onBlur}
        />
      </div>
    );
  },
);

PhoneControl.displayName = "PhoneControl";
