"use client";

import type { ReactNode, Ref } from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { Check, ChevronDown } from "lucide-react";
import * as popup from "../../utils/popup";
import type { FieldSize } from "../FormField/field-types";
import { fieldControl, fieldInput } from "../FormField/field-styles";
import { ComboboxPopup } from "./ComboboxPopup";

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean | undefined;
}

export interface ComboboxProps {
  options: readonly ComboboxOption[];
  /** The chosen option's `value`; an empty string for none. */
  value: string;
  /** Called with the chosen option's `value`. */
  onValueChange: (value: string) => void;
  /** Shown when the typed text matches no option. */
  noMatchesLabel: string;
  /**
   * The number of options the typed text matches, as a screen reader announces it (politely, as it changes):
   * `(count) => `${count} results``. Nothing is announced if omitted.
   */
  resultsLabel?: ((count: number) => string) | undefined;
  placeholder?: string | undefined;
  disabled?: boolean | undefined;
  /** Draws the box red and marks the input invalid for assistive technology. */
  invalid?: boolean | undefined;
  /** Marks the input required for assistive technology; the label shows the asterisk. */
  required?: boolean | undefined;
  /** "small" is the compact density. */
  size?: FieldSize | undefined;
  /** A decorative icon at the start of the box. */
  contentBefore?: ReactNode | undefined;
  /** The field's name in a submitted form. */
  name?: string | undefined;
  /** For a `<label htmlFor>` that names the input. */
  id?: string | undefined;
  /**
   * The accessible name of the input and of its list of options, for a combobox with no label element of its
   * own. Give this or `aria-labelledby`: a `<label htmlFor>` alone names the input but not the list.
   */
  "aria-label"?: string | undefined;
  /** The id of the element that names the input and its list of options, such as a field's label. */
  "aria-labelledby"?: string | undefined;
  /** The combobox was left. */
  onBlur?: (() => void) | undefined;
  /** The `<input>`, for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLInputElement> | undefined;
}

/**
 * A select you can type into: the box shows the chosen option, typing filters the list to the options that
 * contain the text, and the arrow keys and Enter choose. For a short list that needs no typing, see
 * SelectField; for several choices, MultiSelect; for free text with suggestions, Autocomplete.
 */
export const Combobox = ({
  options,
  value,
  onValueChange,
  noMatchesLabel,
  resultsLabel,
  placeholder,
  disabled = false,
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
}: ComboboxProps) => (
  <BaseCombobox.Root<ComboboxOption>
    items={options}
    value={options.find((option) => option.value === value) ?? null}
    onValueChange={(next) => {
      onValueChange(next?.value ?? "");
    }}
    itemToStringLabel={(option) => option.label}
    isItemEqualToValue={(a, b) => a.value === b.value}
    {...(name ? { name } : {})}
    disabled={disabled}
  >
    <BaseCombobox.InputGroup
      className={fieldControl({ size })}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
    >
      {contentBefore}
      <BaseCombobox.Input
        ref={inputRef}
        {...(id ? { id } : {})}
        // Set only when given: Base UI merges these over a Field's own, and undefined would clear the label and
        // invalid state a FormComboboxField supplies.
        {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
        {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
        {...(invalid ? { "aria-invalid": true } : {})}
        aria-required={required || undefined}
        className={fieldInput}
        placeholder={placeholder}
        // The input shows the chosen label; select it so typing replaces it instead of extending it.
        onFocus={(event) => {
          event.currentTarget.select();
        }}
        onBlur={onBlur}
      />
      {/* A mouse affordance only: the input is the keyboard and screen reader control. */}
      <BaseCombobox.Trigger
        className="-me-1 inline-flex w-6 shrink-0 cursor-pointer items-center justify-center self-stretch border-0 bg-transparent p-0 text-fg-secondary outline-none disabled:cursor-not-allowed [&_svg]:size-3.5"
        aria-hidden="true"
        tabIndex={-1}
      >
        <ChevronDown />
      </BaseCombobox.Trigger>
    </BaseCombobox.InputGroup>
    <ComboboxPopup
      noMatchesLabel={noMatchesLabel}
      resultsLabel={resultsLabel}
      naming={{ "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy }}
    >
      {(option: ComboboxOption) => (
        <BaseCombobox.Item key={option.value} value={option} disabled={option.disabled} className={popup.item}>
          <span className={popup.indicator}>
            <BaseCombobox.ItemIndicator>
              <Check aria-hidden="true" />
            </BaseCombobox.ItemIndicator>
          </span>
          {option.label}
        </BaseCombobox.Item>
      )}
    </ComboboxPopup>
  </BaseCombobox.Root>
);
