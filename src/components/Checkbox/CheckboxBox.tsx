"use client";

import type { FocusEventHandler, Ref } from "react";
import { Checkbox } from "@base-ui/react/checkbox";
import { Check, Minus } from "lucide-react";
import { cva } from "class-variance-authority";

/**
 * Figma: a 17px square, `rounded-check` (4px) with a 1px grey border. Ticked and
 * mixed, it fills with the deeper teal (`primary-active`) and carries a white
 * 2.5px mark, 3.7:1 against the fill. The border turns teal on hover.
 */
export const checkboxBox = cva(
  [
    "box-border inline-flex shrink-0 items-center justify-center rounded-check border border-line-strong bg-surface p-0 text-white outline-none [&_svg]:stroke-[2.5]",
    "transition-colors duration-150 ease-standard",
    "not-data-disabled:not-data-checked:not-data-indeterminate:hover:border-primary",
    "not-data-disabled:data-checked:border-primary-active not-data-disabled:data-checked:bg-primary-active",
    "not-data-disabled:data-indeterminate:border-primary-active not-data-disabled:data-indeterminate:bg-primary-active",
    "not-data-disabled:data-invalid:not-data-checked:not-data-indeterminate:border-error-solid",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page",
    "data-disabled:cursor-not-allowed data-disabled:border-line data-disabled:bg-subtle data-disabled:text-fg-disabled",
  ],
  {
    variants: {
      size: {
        medium: "size-4.25 [&_svg]:size-3",
        large: "size-5 [&_svg]:size-3.25",
      },
    },
    defaultVariants: { size: "medium" },
  },
);

export interface CheckboxBoxProps {
  /** Whether the box is ticked. */
  checked: boolean;
  /** The mixed state, e.g. a table header when only some rows are selected. */
  indeterminate?: boolean | undefined;
  /** Called with the new state when the person ticks or clears the box (a click or Space). */
  onCheckedChange: (checked: boolean) => void;
  /** "large" is a 20px box (the default is 17px). */
  size?: "medium" | "large" | undefined;
  /** Greys the box out; it cannot be ticked or focused. */
  disabled?: boolean | undefined;
  /** For a box with no visible label beside it. */
  "aria-label"?: string | undefined;
  /**
   * The id of the element that names the box. Inside a form field Base UI names every control after the field's
   * label; this gives a box its own name (a row of a list, one of several boxes in one field).
   */
  "aria-labelledby"?: string | undefined;
  /** The field's name in a submitted form: the box's hidden input submits "on" while ticked. */
  name?: string | undefined;
  /** The box's hidden `<input type="checkbox">`, e.g. for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLInputElement> | undefined;
  /** The box lost focus. */
  onBlur?: FocusEventHandler<HTMLElement> | undefined;
  /** Keeps a click on the box from also reaching the row or card around it. */
  stopClickPropagation?: boolean | undefined;
}

/**
 * The checkbox square on its own, for form fields (inside a label) and table
 * selection. It is the one place the foundation's checkbox look is defined.
 */
export const CheckboxBox = ({
  checked,
  indeterminate = false,
  onCheckedChange,
  size = "medium",
  disabled,
  name,
  inputRef,
  onBlur,
  stopClickPropagation = false,
  ...rest
}: CheckboxBoxProps) => (
  <Checkbox.Root
    className={checkboxBox({ size })}
    checked={checked}
    indeterminate={indeterminate}
    onCheckedChange={onCheckedChange}
    {...(disabled === undefined ? {} : { disabled })}
    {...(name === undefined ? {} : { name })}
    {...(inputRef === undefined ? {} : { inputRef })}
    {...(onBlur === undefined ? {} : { onBlur })}
    {...(stopClickPropagation
      ? {
          onClick: (event: { stopPropagation: () => void }) => {
            event.stopPropagation();
          },
        }
      : {})}
    {...rest}
  >
    <Checkbox.Indicator render={indeterminate ? <Minus aria-hidden="true" /> : <Check aria-hidden="true" />} />
  </Checkbox.Root>
);
