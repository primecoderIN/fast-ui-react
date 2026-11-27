"use client";

import { useId, type ReactNode } from "react";
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { Select } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import { toErrorText } from "./error-message";
import { FieldFrame } from "./FieldFrame";
import type { FieldOrientation, FieldSize } from "./field-types";
import { fieldControl } from "./field-styles";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface FormSelectFieldProps<TValues extends FieldValues> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  options: readonly SelectOption[];
  placeholder?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  /** "small" is the compact density. */
  size?: FieldSize;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation;
  /** Keep the label for assistive technology only, e.g. a select in a table row. */
  hideLabel?: boolean;
  /** A decorative icon at the start of the box. */
  contentBefore?: ReactNode;
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: (message: string) => string;
}

/** A select bound to react-hook-form. The field value is the selected option's `value` string. */
export const FormSelectField = <TValues extends FieldValues>({
  control,
  name,
  label,
  options,
  placeholder,
  hint,
  required,
  disabled = false,
  size = "medium",
  orientation,
  hideLabel = false,
  contentBefore,
  formatError,
}: FormSelectFieldProps<TValues>) => {
  // The field's label also names the open list of options, so the list is announced as the field's.
  const labelId = useId();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const errorMessage = toErrorText(fieldState.error?.message, formatError);
        const current = typeof field.value === "string" && field.value !== "" ? field.value : null;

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
            triggerLabel
            labelId={labelId}
            {...(hint ? { hint } : {})}
            {...(required ? { required } : {})}
            {...(orientation ? { orientation } : {})}
            {...(errorMessage === undefined ? {} : { errorMessage })}
          >
            <Select.Root<string>
              items={options}
              value={current}
              onValueChange={(value) => {
                field.onChange(value ?? "");
              }}
              name={field.name}
              inputRef={field.ref}
              disabled={disabled}
            >
              <Select.Trigger
                className={cn(
                  fieldControl({ size }),
                  "cursor-pointer justify-between data-popup-open:border-primary-active",
                )}
                data-invalid={fieldState.invalid || undefined}
                aria-required={required || undefined}
                onBlur={field.onBlur}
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
                <Select.Positioner
                  className={popup.positioner}
                  sideOffset={4}
                  alignItemWithTrigger={false}
                >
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
      }}
    />
  );
};
