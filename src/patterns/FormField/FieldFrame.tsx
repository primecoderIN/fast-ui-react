"use client";

import type { ReactNode } from "react";
import { Field } from "@base-ui/react/field";
import { CircleAlert, CircleCheck } from "lucide-react";
import { cn } from "../../utils/cn";
import type { FieldOrientation, FieldSize } from "./field-types";
import { fieldLabel, fieldRoot } from "./field-styles";

/** Under a control: 12px, an icon beside the first line, in the second column when the label is beside the control. */
const MESSAGE =
  "mt-1 flex items-start gap-1 text-caption font-normal group-data-[orientation=horizontal]/field:col-start-2 [&>svg]:mt-0.5 [&>svg]:size-3.5";

export interface FieldFrameProps {
  /** The field's name: it identifies the field to Base UI and in a submitted form. */
  name?: string | undefined;
  /** The field's label, above the control or beside it. It names the control. */
  label: string;
  /** Keep the label out of the layout and give it to assistive technology only. */
  hideLabel?: boolean | undefined;
  /** Help under the control, in grey; it describes the control. */
  hint?: string | undefined;
  /** Adds the asterisk to the label. It does not mark the control: give the control `aria-required` too. */
  required?: boolean | undefined;
  /** Disables the field: Base UI controls inside it are disabled with it (a plain `<input>` needs its own `disabled`). */
  disabled?: boolean | undefined;
  /** The validation message, already formatted for display. */
  errorMessage?: string | undefined;
  /**
   * Shown instead of nothing when there is no error, in green, with a check. It describes the control and is
   * announced when it appears.
   */
  successMessage?: string | undefined;
  /** Marks the field and its control invalid; the label turns red. */
  invalid: boolean;
  /** The field has been left. Base UI tracks it itself when omitted. */
  touched?: boolean | undefined;
  /** The value differs from the first one. Base UI tracks it itself when omitted. */
  dirty?: boolean | undefined;
  /** Label above the control (default) or in a column beside it. */
  orientation?: FieldOrientation | undefined;
  /** The control's size, which sets the gap under the label. */
  size?: FieldSize | undefined;
  /**
   * The control is a button that opens a popup (select, combobox). Its label
   * must not behave as a native <label>, which would also click the button.
   */
  triggerLabel?: boolean | undefined;
  /**
   * The label's DOM id, for a control that names itself with `aria-labelledby`
   * (a trigger whose button text is the chosen value, so it needs the label and
   * the value both).
   */
  labelId?: string | undefined;
  /**
   * DOM ids for the validation message and the hint, for a control that Base UI
   * does not describe by itself (a button that opens a panel): it lists them in
   * its `aria-describedby`.
   */
  messageIds?: { error: string; hint: string } | undefined;
  /** The control. */
  children: ReactNode;
}

/**
 * The shared shell of every form field: label, control, validation message and
 * hint, in a column or with the label beside the control. The field's state
 * (invalid, and touched and dirty when a form library tracks them) goes through
 * Base UI's Field, so the control is labelled and described for assistive
 * technology automatically (for a control Base UI does not describe, see
 * `messageIds`). Every field of the design system is built on it.
 */
export const FieldFrame = ({
  name,
  label,
  hideLabel = false,
  hint,
  required = false,
  disabled = false,
  errorMessage,
  successMessage,
  invalid,
  touched,
  dirty,
  orientation = "vertical",
  size = "medium",
  triggerLabel = false,
  labelId,
  messageIds,
  children,
}: FieldFrameProps) => (
  <Field.Root
    {...(name === undefined ? {} : { name })}
    invalid={invalid}
    {...(touched === undefined ? {} : { touched })}
    {...(dirty === undefined ? {} : { dirty })}
    disabled={disabled}
    className={fieldRoot({ orientation })}
    data-orientation={orientation}
    data-size={size}
  >
    <Field.Label
      className={hideLabel ? "sr-only" : fieldLabel({ size, orientation })}
      {...(labelId ? { id: labelId } : {})}
      {...(triggerLabel ? { nativeLabel: false, render: <div /> } : {})}
    >
      {label}
      {required ? (
        <span aria-hidden="true" className="ms-0.5 text-error-text">
          *
        </span>
      ) : null}
    </Field.Label>
    {children}
    <FieldMessages
      {...(errorMessage === undefined ? {} : { errorMessage })}
      {...(successMessage === undefined ? {} : { successMessage })}
      {...(hint ? { hint } : {})}
      {...(messageIds ? { ids: messageIds } : {})}
      announceSuccess
    />
  </Field.Root>
);

interface FieldMessagesProps {
  /** The validation message, shown in red as an alert. */
  errorMessage?: string | undefined;
  /** A confirmation, shown in green while there is no error. */
  successMessage?: string | undefined;
  /** Help under the control, in grey. */
  hint?: string | undefined;
  /** DOM ids for the validation message and the hint (see FieldFrame's `messageIds`). */
  ids?: { error: string; hint: string } | undefined;
  /**
   * Keep a polite live region where the confirmation goes, there (empty) before it is, so a screen reader announces
   * the confirmation when it appears: a live region added together with its text is often not read.
   */
  announceSuccess?: boolean | undefined;
}

/** What goes under a control: the validation message, or a confirmation, and the hint. Inside a Field.Root. */
export const FieldMessages = ({
  errorMessage,
  successMessage,
  hint,
  ids,
  announceSuccess = false,
}: FieldMessagesProps) => {
  // A description of the control wherever it is drawn, inside the live region or not.
  const success =
    errorMessage === undefined && successMessage !== undefined ? (
      <Field.Description className={cn(MESSAGE, "text-success-text")}>
        <CircleCheck aria-hidden="true" />
        {successMessage}
      </Field.Description>
    ) : null;

  return (
    <>
      <Field.Error
        match={errorMessage !== undefined}
        role="alert"
        className={cn(MESSAGE, "text-error-text")}
        {...(ids ? { id: ids.error } : {})}
      >
        <CircleAlert aria-hidden="true" />
        {errorMessage}
      </Field.Error>
      {announceSuccess ? (
        <div role="status" className="group-data-[orientation=horizontal]/field:col-start-2">
          {success}
        </div>
      ) : (
        success
      )}
      {hint ? (
        <Field.Description className={cn(MESSAGE, "text-fg-secondary")} {...(ids ? { id: ids.hint } : {})}>
          {hint}
        </Field.Description>
      ) : null}
    </>
  );
};
