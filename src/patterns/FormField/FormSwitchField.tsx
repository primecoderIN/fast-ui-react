"use client";

import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { SwitchField, type SwitchFieldProps } from "./SwitchField";

export interface FormSwitchFieldProps<TValues extends FieldValues>
  extends Omit<SwitchFieldProps, "name" | "checked" | "onCheckedChange" | "onBlur" | "invalid" | "inputRef"> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  /** Called after the value changes, e.g. to clear the fields the switch controls. */
  onCheckedChange?: (checked: boolean) => void;
}

/**
 * A SwitchField bound to a boolean react-hook-form field. With its label it is a
 * settings row: the label at the start, the switch at the far end.
 */
export const FormSwitchField = <TValues extends FieldValues>({
  control,
  name,
  onCheckedChange,
  hideLabel = false,
  disabled = false,
  ...switchProps
}: FormSwitchFieldProps<TValues>) => (
  <Controller
    control={control}
    name={name}
    render={({ field, fieldState }) => (
      <SwitchField
        {...switchProps}
        hideLabel={hideLabel}
        disabled={disabled}
        name={field.name}
        inputRef={field.ref}
        checked={field.value === true}
        onCheckedChange={(checked) => {
          field.onChange(checked);
          onCheckedChange?.(checked);
        }}
        onBlur={field.onBlur}
        invalid={fieldState.invalid}
      />
    )}
  />
);
