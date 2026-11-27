"use client";

import {
  Controller,
  type Control,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { SwitchField, type SwitchFieldProps } from "./SwitchField";

export interface FormSwitchFieldProps<TValues extends FieldValues>
  extends Omit<SwitchFieldProps, "name" | "checked" | "onCheckedChange" | "onBlur" | "invalid" | "inputRef"> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  /**
   * react-hook-form validation rules, for forms that do not use a schema resolver (e.g. `{ validate: ... }`). A
   * switch shows no message: a rule that fails marks the switch invalid for assistive technology only, so say why
   * near it.
   */
  rules?: ControllerProps<TValues, FieldPath<TValues>>["rules"] | undefined;
  /** Called after the value changes, e.g. to clear the fields the switch controls. */
  onCheckedChange?: ((checked: boolean) => void) | undefined;
}

/**
 * A SwitchField bound to a boolean react-hook-form field. With its label it is a
 * settings row: the label at the start, the switch at the far end.
 */
export const FormSwitchField = <TValues extends FieldValues>({
  control,
  name,
  rules,
  onCheckedChange,
  hideLabel = false,
  disabled = false,
  ...switchProps
}: FormSwitchFieldProps<TValues>) => (
  <Controller
    control={control}
    name={name}
    {...(rules ? { rules } : {})}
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
