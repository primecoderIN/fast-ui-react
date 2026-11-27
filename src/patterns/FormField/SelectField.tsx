"use client";

import { useId, type ReactNode, type Ref } from "react";
import { Select } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import { FieldFrame } from "./FieldFrame";
import type { FieldOrientation, FieldSize } from "./field-types";
import { fieldControl } from "./field-styles";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean | undefined;
}

export interface SelectFieldProps {
  label: string;
  options: readonly SelectOption[];
  /** The chosen option's `value`; an empty string for none, which shows the placeholder. */
  value: string;
  /** Called with the chosen option's `value`. */
  onValueChange: (value: string) => void;
  /** The field's name in a submitted form. */
  name?: string | undefined;
  placeholder?: string | undefined;
  hint?: string | undefined;
  /** The validation message, in the user's language: shown in red under the field, which it marks invalid. */
  errorMessage?: string | undefined;
  /** Marks the field invalid without a message to show. */
  invalid?: boolean | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  /** "small" is the compact density. */
  size?: FieldSize | undefined;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /** Keep the label for assistive technology only, e.g. a select in a table row. */
  hideLabel?: boolean | undefined;
  /** A decorative icon at the start of the box. */
  contentBefore?: ReactNode | undefined;
  /** The select was left. */
  onBlur?: (() => void) | undefined;
  /** The select's hidden input, e.g. for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLInputElement> | undefined;
}

/**
 * A labelled select with the design system's hint and error. It is controlled: it shows the option whose
 * `value` is `value` and reports a choice through `onValueChange`. Bound to react-hook-form, it is
 * FormSelectField.
 */
export const SelectField = ({
  label,
  options,
  value,
  onValueChange,
  name,
  placeholder,
  hint,
  errorMessage,
  invalid = false,
  required,
  orientation,
  contentBefore,
  onBlur,
  inputRef,
  disabled = false,
  size = "medium",
  hideLabel = false,
}: SelectFieldProps) => {
  // The field's label also names the open list of options, so the list is announced as the field's.
  const labelId = useId();
  const isInvalid = invalid || errorMessage !== undefined;

  return (
    <FieldFrame
      label={label}
      hideLabel={hideLabel}
      disabled={disabled}
      invalid={isInvalid}
      size={size}
      triggerLabel
      labelId={labelId}
      {...(name ? { name } : {})}
      {...(hint ? { hint } : {})}
      {...(required ? { required } : {})}
      {...(orientation ? { orientation } : {})}
      {...(errorMessage === undefined ? {} : { errorMessage })}
    >
      <Select.Root<string>
        items={options}
        value={value === "" ? null : value}
        onValueChange={(next) => {
          onValueChange(next ?? "");
        }}
        {...(name ? { name } : {})}
        inputRef={inputRef}
        disabled={disabled}
      >
        <Select.Trigger
          className={cn(fieldControl({ size }), "cursor-pointer justify-between data-popup-open:border-primary-active")}
          data-invalid={isInvalid || undefined}
          aria-required={required || undefined}
          onBlur={onBlur}
        >
          {contentBefore}
          <Select.Value
            className="min-w-0 flex-1 truncate text-start data-placeholder:text-fg-tertiary"
            placeholder={placeholder}
          />
          <Select.Icon className="flex shrink-0 text-fg-secondary [&_svg]:size-3.5">
            <ChevronDown aria-hidden="true" />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner className={popup.positioner} sideOffset={4} alignItemWithTrigger={false}>
            <Select.Popup className={cn(popup.popup, "min-w-(--anchor-width)")}>
              <Select.List aria-labelledby={labelId}>
                {options.map((option) => (
                  <Select.Item
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className={popup.item}
                  >
                    <span className={popup.indicator}>
                      <Select.ItemIndicator>
                        <Check aria-hidden="true" />
                      </Select.ItemIndicator>
                    </span>
                    <Select.ItemText>{option.label}</Select.ItemText>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </FieldFrame>
  );
};
