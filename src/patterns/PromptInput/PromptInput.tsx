"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { ArrowUp, Square } from "lucide-react";
import { useControllableState } from "../../hooks/useControllableState";
import { useMergedRefs } from "../../hooks/useMergedRefs";
import { cn } from "../../utils/cn";

/** Accessible texts for `PromptInput`'s textarea and submit/stop buttons. */
export interface PromptInputLabels {
  /** Default accessible name for the prompt textarea when `aria-label` is omitted. */
  inputLabel: string;
  /** Accessible name of the submit button. */
  send: string;
  /** Accessible name of the stop button displayed while `streaming` is true. */
  stop: string;
}

/** Ready-made English labels for `PromptInput`. Pass a translated `labels` object for other languages. */
export const ENGLISH_PROMPT_INPUT_LABELS: PromptInputLabels = {
  inputLabel: "Message prompt",
  send: "Send prompt",
  stop: "Stop generating",
};

export interface PromptInputProps {
  /** Controlled prompt text. Omit to run uncontrolled with `defaultValue`. */
  value?: string | undefined;
  /** Initial prompt text when uncontrolled. Default `""`. */
  defaultValue?: string | undefined;
  /** Called with the updated text as the user types or when cleared after submit. */
  onValueChange?: ((value: string) => void) | undefined;
  /** Called with the trimmed non-empty prompt text when submitted via Enter or the Send button. */
  onSubmit?: ((text: string) => void) | undefined;
  /** Called when the user clicks Stop while `streaming` is active. */
  onStop?: (() => void) | undefined;
  /** Placeholder text displayed when the prompt is empty. */
  placeholder?: string | undefined;
  /** Disables the textarea and submit/stop buttons. Default `false`. */
  disabled?: boolean | undefined;
  /** Makes the textarea read-only and prevents submission. Default `false`. */
  readOnly?: boolean | undefined;
  /** Shows a Stop button that invokes `onStop` instead of Send while an AI response streams. Default `false`. */
  streaming?: boolean | undefined;
  /** Submits when pressing `Enter` without `Shift` (guards IME composition). Default `true`. */
  submitOnEnter?: boolean | undefined;
  /** Automatically clears the prompt text after `onSubmit` fires. Default `true`. */
  autoClear?: boolean | undefined;
  /** Maximum visible rows before the textarea scrolls vertically. Default `6`. */
  maxRows?: number | undefined;
  /** Optional maximum character length. */
  maxLength?: number | undefined;
  /** Optional content rendered in a top bar above the textarea (e.g. attached file chips). */
  header?: ReactNode | undefined;
  /** Optional leading toolbar controls rendered at the start of the footer bar (e.g. attach button, model picker). */
  footer?: ReactNode | undefined;
  /** Optional extra action buttons rendered right beside the Send/Stop button. */
  actions?: ReactNode | undefined;
  /** Accessible labels for the textarea and Send/Stop buttons. Defaults to `ENGLISH_PROMPT_INPUT_LABELS`. */
  labels?: PromptInputLabels | undefined;
  /** Accessible name overriding `labels.inputLabel`. */
  "aria-label"?: string | undefined;
  /** Ref forwarded to the underlying `<textarea>` element. */
  inputRef?: Ref<HTMLTextAreaElement> | undefined;
  /** Extra classes on the outer composer card, merged last. */
  className?: string | undefined;
}

/**
 * Composable AI prompt composer with an auto-growing textarea, IME-safe `Enter`-to-submit / `Shift+Enter`
 * newline handling, `streaming` Stop button state, and `header`, `footer`, and `actions` slots for attachment
 * chips, model selectors, and tool toggles.
 */
export const PromptInput = ({
  value,
  defaultValue = "",
  onValueChange,
  onSubmit,
  onStop,
  placeholder,
  disabled = false,
  readOnly = false,
  streaming = false,
  submitOnEnter = true,
  autoClear = true,
  maxRows = 6,
  maxLength,
  header,
  footer,
  actions,
  labels = ENGLISH_PROMPT_INPUT_LABELS,
  "aria-label": ariaLabel,
  inputRef,
  className,
}: PromptInputProps) => {
  const [currentValue, setCurrentValue] = useControllableState({
    value,
    defaultValue,
    onValueChange,
  });
  const localRef = useRef<HTMLTextAreaElement>(null);
  const mergedRef = useMergedRefs(localRef, inputRef);
  const canSubmit = !disabled && !readOnly && !streaming && currentValue.trim().length > 0;

  useEffect(() => {
    const el = localRef.current;
    if (!el) return;
    const maxPx = Math.max(1, maxRows) * 24 + 20;
    const syncHeight = () => {
      el.style.height = "auto";
      el.style.height = el.scrollHeight > 0 ? `${String(Math.min(el.scrollHeight, maxPx))}px` : "";
    };
    syncHeight();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(syncHeight);
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [currentValue, maxRows]);

  const submit = () => {
    if (!canSubmit) return;
    const trimmed = currentValue.trim();
    if (!trimmed) return;
    onSubmit?.(trimmed);
    if (autoClear) setCurrentValue("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && submitOnEnter) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div
      data-disabled={disabled ? "" : undefined}
      data-streaming={streaming ? "" : undefined}
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-card transition-[border-color,box-shadow] duration-150 focus-within:border-primary-active focus-within:ring-2 focus-within:ring-focus/20 data-disabled:bg-subtle data-disabled:opacity-75",
        className,
      )}
    >
      {header ? (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-line-subtle px-3 py-2">{header}</div>
      ) : null}

      <textarea
        ref={mergedRef}
        rows={1}
        aria-label={ariaLabel ?? labels.inputLabel}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
        readOnly={readOnly}
        value={currentValue}
        onChange={(event) => {
          setCurrentValue(event.target.value);
        }}
        onKeyDown={handleKeyDown}
        className="w-full resize-none border-0 bg-transparent px-3.5 pt-3 pb-2 text-body text-fg outline-none placeholder:text-fg-tertiary disabled:cursor-not-allowed disabled:text-fg-disabled"
      />

      <div className="flex items-center justify-between gap-2 px-2.5 pt-1 pb-2.5">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">{footer}</div>

        <div className="ms-auto flex shrink-0 items-center gap-1.5">
          {actions}
          {streaming ? (
            <button
              type="button"
              disabled={disabled}
              aria-label={labels.stop}
              onClick={() => {
                if (!disabled) onStop?.();
              }}
              className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-pill border-0 bg-destructive text-on-destructive transition-colors hover:bg-destructive-hover focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-subtle disabled:text-fg-disabled"
            >
              <Square aria-hidden="true" className="size-3.5" />
            </button>
          ) : (
            <button
              type="button"
              aria-label={labels.send}
              disabled={!canSubmit}
              onClick={submit}
              className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-pill border-0 bg-primary text-on-primary transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none active:bg-primary-active disabled:cursor-not-allowed disabled:bg-subtle disabled:text-fg-disabled"
            >
              <ArrowUp aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
