"use client";

import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { Field } from "@base-ui/react/field";
import { Switch } from "@base-ui/react/switch";
import { cn } from "../../utils/cn";
import { fieldChoice } from "./field-styles";

/** Figma: a 36x20 track with a 14px thumb, 2px in from the edges, so it travels 18px (the other way in RTL). */
const SWITCH_TRACK = [
  "box-border inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-pill border-0 bg-line p-0.5 outline-none",
  "transition-colors duration-150 ease-standard",
  "not-data-disabled:data-checked:bg-primary",
  "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page",
  "data-disabled:cursor-not-allowed data-disabled:bg-subtle",
].join(" ");

const SWITCH_THUMB = [
  "block size-3.5 rounded-full bg-white shadow-sm transition-transform duration-150 ease-standard",
  "ltr:data-checked:translate-x-4.5 rtl:data-checked:-translate-x-4.5",
  "data-disabled:bg-fg-disabled data-disabled:shadow-none",
].join(" ");

export interface FormSwitchFieldProps<TValues extends FieldValues> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  /**
   * Show the switch alone, with the label kept for assistive technology. For a
   * layout that draws the label itself, e.g. in a label column.
   */
  hideLabel?: boolean;
  disabled?: boolean;
  /** Called after the value changes, e.g. to clear the fields the switch controls. */
  onCheckedChange?: (checked: boolean) => void;
}

/**
 * A switch bound to a boolean react-hook-form field. With its label it is a
 * settings row: the label at the start, the switch at the far end.
 */
export const FormSwitchField = <TValues extends FieldValues>({
  control,
  name,
  label,
  hideLabel = false,
  disabled = false,
  onCheckedChange,
}: FormSwitchFieldProps<TValues>) => (
  <Controller
    control={control}
    name={name}
    render={({ field, fieldState }) => {
      const toggle = (
        <Switch.Root
          className={SWITCH_TRACK}
          checked={field.value === true}
          inputRef={field.ref}
          onCheckedChange={(checked) => {
            field.onChange(checked);
            onCheckedChange?.(checked);
          }}
          onBlur={field.onBlur}
          {...(hideLabel ? { "aria-label": label } : {})}
        >
          <Switch.Thumb className={SWITCH_THUMB} />
        </Switch.Root>
      );

      return (
        <Field.Root
          name={field.name}
          invalid={fieldState.invalid}
          touched={fieldState.isTouched}
          dirty={fieldState.isDirty}
          disabled={disabled}
        >
          {hideLabel ? (
            toggle
          ) : (
            <Field.Label className={cn(fieldChoice, "flex justify-between gap-3")}>
              {label}
              {toggle}
            </Field.Label>
          )}
        </Field.Root>
      );
    }}
  />
);
