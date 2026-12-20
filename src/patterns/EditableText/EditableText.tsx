"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cva } from "class-variance-authority";
import { Pencil } from "lucide-react";
import { cn } from "../../utils/cn";

const displayVariants = cva(
  [
    "group/editable inline-flex max-w-full cursor-pointer items-center gap-2 rounded-md border border-transparent bg-transparent text-start text-fg outline-none",
    "transition-[background-color,border-color] duration-150 ease-standard",
    "hover:border-line hover:bg-subtle/60",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page",
    "disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:border-transparent disabled:hover:bg-transparent",
  ],
  {
    variants: {
      size: {
        small: "min-h-7.5 px-2 py-1 text-caption",
        medium: "min-h-9.5 px-2.5 py-1.5 text-body-sm",
        large: "min-h-11 px-3 py-2 text-h4 font-semibold",
      },
    },
    defaultVariants: { size: "medium" },
  },
);

const inputVariants = cva(
  [
    "box-border w-full rounded-md border border-primary-active bg-surface text-fg outline-none",
    "ring-3 ring-primary/15",
  ],
  {
    variants: {
      size: {
        small: "min-h-7.5 px-2 py-1 text-caption",
        medium: "min-h-9.5 px-2.5 py-1.5 text-body-sm",
        large: "min-h-11 px-3 py-2 text-h4 font-semibold",
      },
    },
    defaultVariants: { size: "medium" },
  },
);

export interface EditableTextProps {
  /** Current confirmed text value. */
  value: string;
  /** Called with the updated text when confirmed via Enter or blur. */
  onValueChange: (value: string) => void;
  /** Accessible name of the button that starts editing, e.g. "Edit project title". */
  editLabel: string;
  /** Accessible name of the input while editing. Defaults to `editLabel`. */
  inputLabel?: string | undefined;
  /** Text displayed when `value` is empty. */
  placeholder?: string | undefined;
  /** Renders a `<textarea>` when editing; Ctrl/Cmd+Enter confirms, Escape cancels, blur confirms. */
  multiline?: boolean | undefined;
  /** Allows confirming an empty string. When `false` (default), blank edits revert to the previous value. */
  allowEmpty?: boolean | undefined;
  /** Prevents entering edit mode. */
  disabled?: boolean | undefined;
  /** Maximum character length passed to the input or textarea. */
  maxLength?: number | undefined;
  /** Text and box scale: `"small"`, `"medium"` (default) or `"large"`. */
  size?: "small" | "medium" | "large" | undefined;
  /** Extra classes for the display button and edit input. */
  className?: string | undefined;
}

/**
 * Inline text that turns into an input when clicked or activated by keyboard. Confirmed with Enter (or Ctrl/Cmd+Enter
 * in `multiline` mode) or on blur; cancelled with Escape, which restores the original value and returns focus to the
 * text button.
 */
export const EditableText = ({
  value,
  onValueChange,
  editLabel,
  inputLabel,
  placeholder,
  multiline = false,
  allowEmpty = false,
  disabled = false,
  maxLength,
  size = "medium",
  className,
}: EditableTextProps) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // Prevents `onBlur` from committing after Escape cancelled or Enter already committed.
  const skipBlurRef = useRef(false);
  const returnFocusRef = useRef(false);

  useEffect(() => {
    if (editing) {
      const el = multiline ? textareaRef.current : inputRef.current;
      el?.focus();
      el?.select();
      return;
    }
    if (returnFocusRef.current) {
      returnFocusRef.current = false;
      buttonRef.current?.focus();
    }
  }, [editing, multiline]);

  const startEditing = () => {
    if (disabled) return;
    setDraft(value);
    skipBlurRef.current = false;
    setEditing(true);
  };

  const commit = (restoreFocus: boolean) => {
    const trimmed = draft.trim();
    const next = trimmed === "" && !allowEmpty ? value : draft;
    skipBlurRef.current = true;
    returnFocusRef.current = restoreFocus;
    setEditing(false);
    if (next !== value) {
      onValueChange(next);
    }
  };

  const cancel = () => {
    skipBlurRef.current = true;
    returnFocusRef.current = true;
    setDraft(value);
    setEditing(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      cancel();
      return;
    }
    if (event.key === "Enter" && (!multiline || event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      commit(true);
    }
  };

  const handleBlur = () => {
    if (skipBlurRef.current) {
      skipBlurRef.current = false;
      return;
    }
    commit(false);
  };

  if (editing) {
    const commonProps = {
      value: draft,
      "aria-label": inputLabel ?? editLabel,
      placeholder,
      maxLength,
      onKeyDown: handleKeyDown,
      onBlur: handleBlur,
      className: cn(inputVariants({ size }), multiline && "min-h-20 resize-y", className),
    };

    return multiline ? (
      <textarea
        ref={textareaRef}
        {...commonProps}
        onChange={(event) => {
          setDraft(event.currentTarget.value);
        }}
      />
    ) : (
      <input
        ref={inputRef}
        type="text"
        {...commonProps}
        onChange={(event) => {
          setDraft(event.currentTarget.value);
        }}
      />
    );
  }

  const isEmpty = value === "";
  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      aria-label={isEmpty ? editLabel : `${editLabel}: ${value}`}
      onClick={startEditing}
      className={cn(displayVariants({ size }), className)}
    >
      <span className={cn("min-w-0 flex-1", multiline && "whitespace-pre-wrap", isEmpty && "text-fg-tertiary")}>
        {isEmpty ? (placeholder ?? "") : value}
      </span>
      {!disabled ? (
        <Pencil
          aria-hidden="true"
          className="size-3.5 shrink-0 text-fg-tertiary opacity-0 transition-opacity duration-150 group-hover/editable:opacity-100 group-focus-visible/editable:opacity-100"
        />
      ) : null}
    </button>
  );
};
