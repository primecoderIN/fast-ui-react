"use client";

import { useRef, useState, type Ref } from "react";
import { X } from "lucide-react";
import { assignRef } from "../../utils/assign-ref";
import { cn } from "../../utils/cn";
import type { FieldSize } from "../FormField/field-types";
import { fieldChip, fieldChipRemove, fieldChipsBox, fieldControl, fieldInput } from "../FormField/field-styles";

/** The texts of the field. The design system has no i18n, so the caller supplies them. */
export interface TagsInputLabels {
  /** Accessible name of the button that removes a tag, from the tag's text: `(tag) => `Remove ${tag}``. */
  remove: (tag: string) => string;
}

export interface TagsInputProps {
  /** The tags, in the order they were added. */
  value: readonly string[];
  /** Called with the new list of tags. */
  onValueChange: (value: string[]) => void;
  labels: TagsInputLabels;
  /**
   * The characters that end a tag as they are typed or pasted, besides Enter. Default `[","]`. Pasted text is
   * split at them, so pasting "a, b, c" adds three tags.
   */
  separators?: readonly string[] | undefined;
  /** Let the same tag be added twice. By default a tag already in the list is not added again. */
  allowDuplicates?: boolean | undefined;
  /** The most tags the list takes; the input stops adding past it. */
  maxTags?: number | undefined;
  /** Returns false for a tag that must not be added (an email address that is not one); the text stays in the input. */
  isValidTag?: ((tag: string) => boolean) | undefined;
  placeholder?: string | undefined;
  disabled?: boolean | undefined;
  /** Draws the box red and marks the input invalid for assistive technology. */
  invalid?: boolean | undefined;
  /** Marks the input required for assistive technology; the label shows the asterisk. */
  required?: boolean | undefined;
  /** "small" is the compact density. */
  size?: FieldSize | undefined;
  /** For a `<label htmlFor>` that names the input. */
  id?: string | undefined;
  /** The accessible name of the input, for a control with no label element of its own. */
  "aria-label"?: string | undefined;
  /** The id of the element that names the input, such as a field's label. */
  "aria-labelledby"?: string | undefined;
  /** The ids of the field's message and hint, read after the name. */
  "aria-describedby"?: string | undefined;
  /** The control was left. Text typed and not yet a tag becomes one first. */
  onBlur?: (() => void) | undefined;
  /** The `<input>`, for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLInputElement> | undefined;
}

const DEFAULT_SEPARATORS: readonly string[] = [","];

/**
 * An input that turns what is typed into tags: Enter or a separator (a comma) ends a tag, a tag is removed with
 * the button on it or with Backspace in the empty input, and text left in the input when it is left becomes a
 * tag. For a choice from a fixed list, see MultiSelect.
 */
export const TagsInput = ({
  value,
  onValueChange,
  labels,
  separators = DEFAULT_SEPARATORS,
  allowDuplicates = false,
  maxTags,
  isValidTag,
  placeholder,
  disabled = false,
  invalid = false,
  required = false,
  size = "medium",
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  onBlur,
  inputRef,
}: TagsInputProps) => {
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLInputElement | null>(null);

  /** Adds the tags in `text` (split at the separators); returns whether the text was used up. */
  const add = (text: string): boolean => {
    const parts = separators.reduce<string[]>(
      (pieces, separator) => pieces.flatMap((piece) => piece.split(separator)),
      [text],
    );
    const next = [...value];
    let rejected = false;
    for (const part of parts) {
      const tag = part.trim();
      if (tag === "") continue;
      const full = maxTags !== undefined && next.length >= maxTags;
      const duplicate = !allowDuplicates && next.includes(tag);
      if (full || (isValidTag && !isValidTag(tag))) rejected = true;
      // A duplicate is dropped without complaint: the tag is there already.
      else if (!duplicate) next.push(tag);
    }
    if (next.length !== value.length) onValueChange(next);
    return !rejected;
  };

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- clicking empty box area focuses the real <input> inside
    <div
      className={cn(fieldControl({ size }), fieldChipsBox)}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      onClick={() => {
        input.current?.focus();
      }}
    >
      {value.map((tag, index) => (
        <span key={`${tag}-${String(index)}`} className={fieldChip}>
          <span className="min-w-0 truncate">{tag}</span>
          <button
            type="button"
            aria-label={labels.remove(tag)}
            disabled={disabled}
            className={fieldChipRemove}
            onClick={(event) => {
              event.stopPropagation();
              onValueChange(value.filter((_, at) => at !== index));
              input.current?.focus();
            }}
          >
            <X aria-hidden="true" />
          </button>
        </span>
      ))}
      <input
        ref={(element) => {
          input.current = element;
          assignRef(inputRef, element);
        }}
        type="text"
        {...(id ? { id } : {})}
        {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
        {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
        {...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {})}
        aria-invalid={invalid || undefined}
        aria-required={required || undefined}
        autoComplete="off"
        className={cn(fieldInput, "min-w-20 flex-1 self-auto")}
        placeholder={value.length === 0 ? placeholder : undefined}
        disabled={disabled}
        value={draft}
        onChange={(event) => {
          const text = event.target.value;
          // A separator typed (or pasted) ends the tag before it; what is left stays in the input.
          if (separators.some((separator) => text.includes(separator))) {
            const kept = separators.reduce<string[]>(
              (pieces, separator) => pieces.flatMap((piece) => piece.split(separator)),
              [text],
            );
            const last = kept[kept.length - 1] ?? "";
            const complete = text.slice(0, text.length - last.length);
            setDraft(add(complete) ? last : text);
          } else setDraft(text);
        }}
        onKeyDown={(event) => {
          // While an input method composes (Japanese, Chinese, Korean), Enter and Backspace are the input method's:
          // Enter confirms the characters, it does not end the tag.
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          if (event.key === "Enter" && draft.trim() !== "") {
            // Enter ends a tag, not the form.
            event.preventDefault();
            if (add(draft)) setDraft("");
          } else if (event.key === "Backspace" && draft === "" && value.length > 0) {
            onValueChange(value.slice(0, -1));
          }
        }}
        onBlur={() => {
          if (draft.trim() !== "" && add(draft)) setDraft("");
          onBlur?.();
        }}
      />
    </div>
  );
};
