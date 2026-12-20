"use client";

import type { Ref } from "react";
import { Checkbox } from "@base-ui/react/checkbox";
import { CheckboxGroup } from "@base-ui/react/checkbox-group";
import { Field } from "@base-ui/react/field";
import { Fieldset } from "@base-ui/react/fieldset";
import { Check } from "lucide-react";
import { checkboxBox } from "../../components/Checkbox/CheckboxBox";
import { cn } from "../../utils/cn";
import { FieldMessages } from "./FieldFrame";
import type { FieldOrientation } from "./field-types";
import { fieldChoice, fieldLabel, fieldRoot } from "./field-styles";

export interface CheckboxOption {
  /** Value included in the group's array while checked. */
  value: string;
  /** Visible text beside the checkbox. */
  label: string;
  /** Optional supporting line beneath the label. */
  description?: string | undefined;
  /** Disables only this option. */
  disabled?: boolean | undefined;
}

export interface CheckboxGroupFieldProps {
  /** Legend naming the checkbox group. */
  label: string;
  /** Checkboxes to display, in order. */
  options: readonly CheckboxOption[];
  /** Checked option `value`s. */
  value: readonly string[];
  /** Called with the updated array of checked `value`s. */
  onValueChange: (value: string[]) => void;
  /** Field name in a submitted form. */
  name?: string | undefined;
  /** Help text shown beneath the group. */
  hint?: string | undefined;
  /** Validation error message in the user's language; marks the group invalid. */
  errorMessage?: string | undefined;
  /** Marks the group invalid without displaying a message. */
  invalid?: boolean | undefined;
  /** Displays the required indicator beside the legend. */
  required?: boolean | undefined;
  /** Disables every checkbox in the group. */
  disabled?: boolean | undefined;
  /** Label above the group (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /** Arrange checkboxes vertically (default) or wrapping horizontally. */
  layout?: "vertical" | "horizontal" | undefined;
  /** `"medium"` (17px, default) or `"large"` (20px) checkbox size. */
  size?: "medium" | "large" | undefined;
  /** Called when focus leaves any checkbox in the group. */
  onBlur?: (() => void) | undefined;
  /** Ref attached to the first checkbox's hidden input, e.g. for react-hook-form error focus. */
  inputRef?: Ref<HTMLInputElement> | undefined;
}

/**
 * A labelled group of checkboxes on Base UI CheckboxGroup whose controlled value is a string array. Includes the
 * design system's hint and validation messages. Bound to react-hook-form, it is FormCheckboxGroupField.
 */
export const CheckboxGroupField = ({
  label,
  options,
  value,
  onValueChange,
  name,
  hint,
  errorMessage,
  invalid = false,
  required = false,
  disabled = false,
  orientation = "vertical",
  layout = "vertical",
  size = "medium",
  onBlur,
  inputRef,
}: CheckboxGroupFieldProps) => {
  const isInvalid = invalid || errorMessage !== undefined;

  return (
    <Field.Root {...(name ? { name } : {})} invalid={isInvalid} disabled={disabled}>
      <Fieldset.Root
        className={cn(fieldRoot({ orientation }), "m-0 border-0 p-0")}
        data-orientation={orientation}
        render={
          <CheckboxGroup
            value={[...value]}
            onValueChange={(next) => {
              onValueChange(next);
            }}
            disabled={disabled}
            role="group"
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
        <div className={cn("flex gap-2.5", layout === "horizontal" ? "flex-row flex-wrap gap-x-5" : "flex-col")}>
          {options.map((option, index) => (
            <Field.Item key={option.value} disabled={option.disabled}>
              <Field.Label className={cn(fieldChoice, option.description && "items-start")}>
                <Checkbox.Root
                  value={option.value}
                  {...(name ? { name } : {})}
                  className={cn(checkboxBox({ size }), option.description && "mt-0.5")}
                  onBlur={onBlur}
                  {...(index === 0 && inputRef ? { inputRef } : {})}
                >
                  <Checkbox.Indicator render={<Check aria-hidden="true" />} />
                </Checkbox.Root>
                <span className="flex min-w-0 flex-col">
                  <span>{option.label}</span>
                  {option.description ? (
                    <span className="text-caption font-normal text-fg-secondary">{option.description}</span>
                  ) : null}
                </span>
              </Field.Label>
            </Field.Item>
          ))}
        </div>
        <FieldMessages {...(errorMessage === undefined ? {} : { errorMessage })} {...(hint ? { hint } : {})} />
      </Fieldset.Root>
    </Field.Root>
  );
};
