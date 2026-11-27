"use client";

import type { ReactNode, Ref } from "react";
import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import * as popup from "../../utils/popup";
import type { FieldSize } from "../FormField/field-types";
import { fieldControl, fieldInput } from "../FormField/field-styles";
import { ComboboxPopup } from "./ComboboxPopup";

export interface AutocompleteProps {
  /** The suggestions: the ones that contain the typed text are listed. */
  suggestions: readonly string[];
  /** The text in the field: what was typed, or the suggestion that was chosen. */
  value: string;
  /** Called with the new text as the person types, and with a suggestion's text when one is chosen. */
  onValueChange: (value: string) => void;
  /** Shown when the typed text matches no suggestion. If omitted the list is hidden while nothing matches. */
  noMatchesLabel?: string | undefined;
  /**
   * The number of suggestions the typed text matches, as a screen reader announces it (politely, as it changes):
   * `(count) => `${count} suggestions``. Nothing is announced if omitted.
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
   * The accessible name of the input and of its list of suggestions, for a field with no label element of its
   * own. Give this or `aria-labelledby`.
   */
  "aria-label"?: string | undefined;
  /** The id of the element that names the input and its list, such as a field's label. */
  "aria-labelledby"?: string | undefined;
  /** The field was left. */
  onBlur?: (() => void) | undefined;
  /** The `<input>`, for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLInputElement> | undefined;
}

/**
 * A text input with suggestions: the value is whatever is typed, and a list of the suggestions that contain it
 * offers to complete it. Unlike Combobox the text need not be one of the suggestions. The arrow keys move through
 * the list and Enter takes the suggestion.
 */
export const Autocomplete = ({
  suggestions,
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
}: AutocompleteProps) => (
  <BaseAutocomplete.Root
    items={suggestions}
    value={value}
    onValueChange={(next) => {
      onValueChange(next);
    }}
    mode="list"
    {...(name ? { name } : {})}
    disabled={disabled}
  >
    <div
      className={fieldControl({ size })}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
    >
      {contentBefore}
      <BaseAutocomplete.Input
        ref={inputRef}
        {...(id ? { id } : {})}
        {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
        {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
        {...(invalid ? { "aria-invalid": true } : {})}
        aria-required={required || undefined}
        className={fieldInput}
        placeholder={placeholder}
        onBlur={onBlur}
      />
    </div>
    <ComboboxPopup
      noMatchesLabel={noMatchesLabel}
      resultsLabel={resultsLabel}
      naming={{ "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy }}
    >
      {(suggestion: string) => (
        <BaseAutocomplete.Item key={suggestion} value={suggestion} className={popup.item}>
          {suggestion}
        </BaseAutocomplete.Item>
      )}
    </ComboboxPopup>
  </BaseAutocomplete.Root>
);
