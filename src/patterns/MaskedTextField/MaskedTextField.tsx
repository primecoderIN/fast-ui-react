"use client";

import { useLayoutEffect, useRef, type ChangeEvent, type Ref } from "react";
import { Field } from "@base-ui/react/field";
import { CircleCheck } from "lucide-react";
import { FieldFrame } from "../FormField/FieldFrame";
import { fieldControl, fieldInput } from "../FormField/field-styles";
import type { FieldOrientation, FieldSize } from "../FormField/field-types";
import type { TextFieldProps } from "../FormField/TextField";
import { applyMask, caretAfterSlots, countSlotsBefore, maskPlaceholder } from "./mask-engine";

export interface MaskedTextFieldProps extends Omit<
  TextFieldProps,
  "type" | "acceptInput" | "passwordToggleLabels" | "value" | "onValueChange"
> {
  /**
   * Pattern defining valid positions and literal separators: `9` for a digit, `a` for an ASCII letter, `*` for
   * alphanumeric, and `\\` to escape a literal character (e.g. `"9999 9999 9999 9999"` or `"(999) 999-9999"`).
   */
  mask: string;
  /** Current value: formatted with literals when `valueMode="masked"` (default), or raw slot characters when `"unmasked"`. */
  value: string;
  /** Called on each change with the masked or unmasked string according to `valueMode`. */
  onValueChange: (value: string) => void;
  /**
   * Whether `value` and `onValueChange` carry the formatted string (`"masked"`, default) or only the raw slot
   * characters (`"unmasked"`).
   */
  valueMode?: "masked" | "unmasked" | undefined;
  /** Character used for empty slots in the generated placeholder when `placeholder` is omitted. Defaults to `"_"`. */
  placeholderChar?: string | undefined;
  /** Called once every slot in `mask` is filled, receiving the value in the active `valueMode`. */
  onComplete?: ((value: string) => void) | undefined;
  /** Label above the control (default) or beside it. */
  orientation?: FieldOrientation | undefined;
  /** Control height density. */
  size?: FieldSize | undefined;
  /** Ref forwarded to the underlying `<input>`. */
  inputRef?: Ref<HTMLInputElement> | undefined;
}

const assignRef = (ref: Ref<HTMLInputElement> | undefined, node: HTMLInputElement | null) => {
  if (!ref) return;
  if (typeof ref === "function") {
    ref(node);
  } else {
    (ref as { current: HTMLInputElement | null }).current = node;
  }
};

/**
 * A text field that formats and constrains input to a pattern such as a card number, postcode or reference code.
 * Accepts both typed characters and formatted pastes cleanly, preserves caret placement during mid-string edits,
 * and exposes `valueMode` to store either the formatted string or the unmasked slot characters. Bound to
 * react-hook-form, it is FormMaskedField.
 */
export const MaskedTextField = ({
  label,
  mask,
  value,
  onValueChange,
  valueMode = "masked",
  placeholder,
  placeholderChar = "_",
  onComplete,
  hint,
  errorMessage,
  invalid = false,
  successMessage,
  required,
  contentBefore,
  contentAfter,
  orientation,
  inputRef,
  name,
  hideLabel = false,
  size = "medium",
  disabled = false,
  ...inputProps
}: MaskedTextFieldProps) => {
  const localRef = useRef<HTMLInputElement | null>(null);
  const pendingCaret = useRef<number | null>(null);

  const formatted = applyMask(value, mask);
  const displayValue = formatted.masked;
  const resolvedPlaceholder = placeholder ?? maskPlaceholder(mask, placeholderChar);
  const isInvalid = invalid || errorMessage !== undefined;
  const isConfirmed = !isInvalid && successMessage !== undefined;

  useLayoutEffect(() => {
    const caret = pendingCaret.current;
    const el = localRef.current;
    if (caret === null || !el || document.activeElement !== el) return;
    pendingCaret.current = null;
    el.setSelectionRange(caret, caret);
  }, [displayValue]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.currentTarget.value;
    const selectionEnd = event.currentTarget.selectionEnd ?? raw.length;
    const slotsBeforeCaret = countSlotsBefore(raw, selectionEnd, mask);
    const next = applyMask(raw, mask);
    pendingCaret.current = caretAfterSlots(next.masked, slotsBeforeCaret, mask);

    const emitted = valueMode === "unmasked" ? next.unmasked : next.masked;
    onValueChange(emitted);
    if (next.complete && !formatted.complete) {
      onComplete?.(emitted);
    }
  };

  return (
    <FieldFrame
      label={label}
      hideLabel={hideLabel}
      disabled={disabled}
      invalid={isInvalid}
      size={size}
      {...(name ? { name } : {})}
      {...(hint ? { hint } : {})}
      {...(required ? { required } : {})}
      {...(orientation ? { orientation } : {})}
      {...(errorMessage === undefined ? {} : { errorMessage })}
      {...(isConfirmed ? { successMessage } : {})}
    >
      <div
        className={fieldControl({ size })}
        data-invalid={isInvalid || undefined}
        data-success={isConfirmed || undefined}
        data-disabled={disabled || undefined}
      >
        {contentBefore}
        <Field.Control
          {...inputProps}
          ref={(node: HTMLInputElement | null) => {
            localRef.current = node;
            assignRef(inputRef, node);
          }}
          type="text"
          className={fieldInput}
          disabled={disabled}
          aria-required={required || undefined}
          placeholder={resolvedPlaceholder}
          value={displayValue}
          onChange={handleChange}
        />
        {isConfirmed ? (
          <span className="inline-flex shrink-0 text-success-solid [&_svg]:size-3.5">
            <CircleCheck aria-hidden="true" />
          </span>
        ) : null}
        {contentAfter}
      </div>
    </FieldFrame>
  );
};
