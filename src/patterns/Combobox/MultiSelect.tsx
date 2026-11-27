"use client";

import type { ReactNode, Ref } from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { Check, X } from "lucide-react";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import type { FieldSize } from "../FormField/field-types";
import { fieldChip, fieldChipRemove, fieldChipsBox, fieldControl, fieldInput } from "../FormField/field-styles";
import { ComboboxPopup } from "./ComboboxPopup";
import type { ComboboxOption } from "./Combobox";

/** The texts of the field. The design system has no i18n, so the caller supplies them. */
export interface MultiSelectLabels {
  /** Shown when the typed text matches no option. */
  noMatches: string;
  /** Accessible name of the button that removes a chosen option, from the option's label: `(label) => `Remove ${label}``. */
  remove: (label: string) => string;
  /**
   * The number of options the typed text matches, as a screen reader announces it (politely, as it changes):
   * `(count) => `${count} results``. Nothing is announced if omitted.
   */
  results?: ((count: number) => string) | undefined;
}

export interface MultiSelectProps {
  options: readonly ComboboxOption[];
  /** The `value`s of the chosen options, in the order they were chosen. */
  value: readonly string[];
  /** Called with the `value`s of the chosen options. */
  onValueChange: (value: string[]) => void;
  labels: MultiSelectLabels;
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
   * The accessible name of the input and of its list of options, for a control with no label element of its own.
   * Give this or `aria-labelledby`.
   */
  "aria-label"?: string | undefined;
  /** The id of the element that names the input and its list of options, such as a field's label. */
  "aria-labelledby"?: string | undefined;
  /** The control was left. */
  onBlur?: (() => void) | undefined;
  /** The `<input>`, for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLInputElement> | undefined;
}

/**
 * A select for several options. The chosen ones are chips in the box, each with a button that removes it, and
 * the box grows onto more lines as chips are added. Typing filters the list, the arrow keys and Enter add an
 * option and the list stays open for the next; Backspace in the empty input removes the last chip.
 */
export const MultiSelect = ({
  options,
  value,
  onValueChange,
  labels,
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
}: MultiSelectProps) => (
  <BaseCombobox.Root<ComboboxOption, true>
    multiple
    items={options}
    // In the order they were chosen, as `value` holds them: not the options' order.
    value={value.flatMap((chosen) => options.filter((option) => option.value === chosen))}
    onValueChange={(next) => {
      onValueChange(next.map((option) => option.value));
    }}
    itemToStringLabel={(option) => option.label}
    isItemEqualToValue={(a, b) => a.value === b.value}
    {...(name ? { name } : {})}
    disabled={disabled}
  >
    <BaseCombobox.Chips
      className={cn(fieldControl({ size }), fieldChipsBox)}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
    >
      {contentBefore}
      <BaseCombobox.Value>
        {(chosen: ComboboxOption[]) => (
          <>
            {chosen.map((option) => (
              <BaseCombobox.Chip key={option.value} aria-label={option.label} className={fieldChip}>
                <span className="min-w-0 truncate">{option.label}</span>
                <BaseCombobox.ChipRemove aria-label={labels.remove(option.label)} className={fieldChipRemove}>
                  <X aria-hidden="true" />
                </BaseCombobox.ChipRemove>
              </BaseCombobox.Chip>
            ))}
            <BaseCombobox.Input
              ref={inputRef}
              {...(id ? { id } : {})}
              {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
              {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
              {...(invalid ? { "aria-invalid": true } : {})}
              aria-required={required || undefined}
              className={cn(fieldInput, "min-w-20 flex-1 self-auto")}
              placeholder={chosen.length === 0 ? placeholder : undefined}
              onBlur={onBlur}
            />
          </>
        )}
      </BaseCombobox.Value>
    </BaseCombobox.Chips>
    <ComboboxPopup
      noMatchesLabel={labels.noMatches}
      resultsLabel={labels.results}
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
