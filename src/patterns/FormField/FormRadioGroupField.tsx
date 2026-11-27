"use client";

import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { Field } from "@base-ui/react/field";
import { Fieldset } from "@base-ui/react/fieldset";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { cn } from "../../utils/cn";
import { toErrorText } from "./error-message";
import { FieldMessages } from "./FieldFrame";
import type { FieldOrientation } from "./field-types";
import { fieldChoice, fieldLabel, fieldRoot } from "./field-styles";

/** Figma: a 16px circle with a 2px border, and an 8px dot in the brand teal when chosen. */
const RADIO = [
  "group/radio box-border inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-line-strong bg-surface p-0 outline-none",
  "transition-colors duration-150 ease-standard",
  "not-data-disabled:not-data-checked:hover:border-fg-secondary",
  "not-data-disabled:data-checked:border-primary",
  "not-data-disabled:data-invalid:not-data-checked:border-error-solid",
  "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page",
  "data-disabled:cursor-not-allowed data-disabled:border-line data-disabled:bg-subtle",
].join(" ");

const RADIO_DOT = "size-2 rounded-full bg-primary group-data-disabled/radio:bg-fg-disabled";

export interface RadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface FormRadioGroupFieldProps<TValues extends FieldValues> {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  options: readonly RadioOption[];
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  /** Label above the group (default) or in a column beside it. */
  orientation?: FieldOrientation;
  /** Lay the options out in a column (default) or a row. */
  layout?: "vertical" | "horizontal";
  /** Turns a stored schema message (an i18n key) into display text. */
  formatError?: (message: string) => string;
}

/** A radio group bound to react-hook-form. The field value is the chosen option's `value` string. */
export const FormRadioGroupField = <TValues extends FieldValues>({
  control,
  name,
  label,
  options,
  hint,
  required = false,
  disabled = false,
  orientation = "vertical",
  layout = "vertical",
  formatError,
}: FormRadioGroupFieldProps<TValues>) => (
  <Controller
    control={control}
    name={name}
    render={({ field, fieldState }) => {
      const errorMessage = toErrorText(fieldState.error?.message, formatError);

      return (
        <Field.Root
          name={field.name}
          invalid={fieldState.invalid}
          touched={fieldState.isTouched}
          dirty={fieldState.isDirty}
          disabled={disabled}
        >
          <Fieldset.Root
            className={cn(fieldRoot({ orientation }), "m-0 border-0 p-0")}
            data-orientation={orientation}
            render={
              <RadioGroup
                value={field.value == null ? "" : String(field.value)}
                onValueChange={(value) => {
                  field.onChange(value);
                }}
                inputRef={field.ref}
                aria-required={required || undefined}
              />
            }
          >
            <Fieldset.Legend
              className={fieldLabel({ orientation })}
              data-invalid={fieldState.invalid || undefined}
            >
              {label}
              {required ? (
                <span aria-hidden="true" className="ms-0.5 text-error-text">
                  *
                </span>
              ) : null}
            </Fieldset.Legend>
            <div
              className={cn(
                "flex gap-2",
                layout === "horizontal" ? "flex-row flex-wrap gap-x-4" : "flex-col",
              )}
            >
              {options.map((option) => (
                <Field.Item key={option.value} disabled={option.disabled}>
                  <Field.Label className={fieldChoice}>
                    <Radio.Root value={option.value} className={RADIO} onBlur={field.onBlur}>
                      <Radio.Indicator className={RADIO_DOT} />
                    </Radio.Root>
                    {option.label}
                  </Field.Label>
                </Field.Item>
              ))}
            </div>
            <FieldMessages
              {...(errorMessage === undefined ? {} : { errorMessage })}
              {...(hint ? { hint } : {})}
            />
          </Fieldset.Root>
        </Field.Root>
      );
    }}
  />
);
