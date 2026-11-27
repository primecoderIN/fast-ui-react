"use client";

import type { Ref } from "react";
import { Field } from "@base-ui/react/field";
import { Fieldset } from "@base-ui/react/fieldset";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { cn } from "../../utils/cn";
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
  disabled?: boolean | undefined;
}

export interface RadioGroupFieldProps {
  label: string;
  options: readonly RadioOption[];
  /** The chosen option's `value`; an empty string for none. */
  value: string;
  /** Called with the chosen option's `value`. */
  onValueChange: (value: string) => void;
  /** The field's name in a submitted form. */
  name?: string | undefined;
  hint?: string | undefined;
  /** The validation message, in the user's language: shown in red under the group, which it marks invalid. */
  errorMessage?: string | undefined;
  /** Marks the group invalid without a message to show. */
  invalid?: boolean | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  /** Label above the group (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /** Lay the options out in a column (default) or a row. */
  layout?: "vertical" | "horizontal" | undefined;
  /** An option was left. */
  onBlur?: (() => void) | undefined;
  /** The group's hidden input, e.g. for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLInputElement> | undefined;
}

/**
 * A labelled radio group with the design system's hint and error. It is controlled: it checks the option whose
 * `value` is `value` and reports a choice through `onValueChange`. Bound to react-hook-form, it is
 * FormRadioGroupField.
 */
export const RadioGroupField = ({
  label,
  options,
  value,
  onValueChange,
  name,
  hint,
  errorMessage,
  onBlur,
  inputRef,
  invalid = false,
  required = false,
  disabled = false,
  orientation = "vertical",
  layout = "vertical",
}: RadioGroupFieldProps) => {
  const isInvalid = invalid || errorMessage !== undefined;

  return (
    <Field.Root {...(name ? { name } : {})} invalid={isInvalid} disabled={disabled}>
      <Fieldset.Root
        className={cn(fieldRoot({ orientation }), "m-0 border-0 p-0")}
        data-orientation={orientation}
        render={
          <RadioGroup
            value={value}
            onValueChange={(next) => {
              onValueChange(String(next));
            }}
            inputRef={inputRef}
            aria-required={required || undefined}
          />
        }
      >
        <Fieldset.Legend className={fieldLabel({ orientation })} data-invalid={isInvalid || undefined}>
          {label}
          {required ? (
            <span aria-hidden="true" className="ms-0.5 text-error-text">
              *
            </span>
          ) : null}
        </Fieldset.Legend>
        <div className={cn("flex gap-2", layout === "horizontal" ? "flex-row flex-wrap gap-x-4" : "flex-col")}>
          {options.map((option) => (
            <Field.Item key={option.value} disabled={option.disabled}>
              <Field.Label className={fieldChoice}>
                <Radio.Root value={option.value} className={RADIO} onBlur={onBlur}>
                  <Radio.Indicator className={RADIO_DOT} />
                </Radio.Root>
                {option.label}
              </Field.Label>
            </Field.Item>
          ))}
        </div>
        <FieldMessages {...(errorMessage === undefined ? {} : { errorMessage })} {...(hint ? { hint } : {})} />
      </Fieldset.Root>
    </Field.Root>
  );
};
