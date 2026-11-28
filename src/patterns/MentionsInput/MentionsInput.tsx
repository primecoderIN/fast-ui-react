"use client";

import { useId, useRef, useState, type Ref } from "react";
import { assignRef } from "../../utils/assign-ref";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import type { FieldSize } from "../FormField/field-types";
import { fieldControl } from "../FormField/field-styles";
import { applyMention, findMention } from "./mention-text";

export interface MentionSuggestion {
  /** Identifies the person. */
  id: string;
  /** The name that is written into the text and shown in the list. */
  label: string;
  /** A second line in the list, e.g. an email address. It is also searched. */
  description?: string | undefined;
}

export interface MentionsInputProps {
  /** The text, with each mention written as the trigger and the name: "Ask @Jane Doe about it". */
  value: string;
  /** Called with the text as it is typed, and when a person is chosen from the list. */
  onValueChange: (value: string) => void;
  /** The people that can be mentioned. */
  suggestions: readonly MentionSuggestion[];
  /** The character that starts a mention. Default "@". */
  trigger?: string | undefined;
  /** Called with the person when one is chosen from the list. */
  onMention?: ((suggestion: MentionSuggestion) => void) | undefined;
  /** The most suggestions listed. Default 6. */
  maxSuggestions?: number | undefined;
  /** Shown in the empty text area, e.g. "Type @ to mention someone". */
  placeholder?: string | undefined;
  /** The height of the text area in lines. Default 4. */
  rows?: number | undefined;
  /** Makes the text area read only and greyed. */
  disabled?: boolean | undefined;
  /** Draws the box red and marks the text area invalid for assistive technology. */
  invalid?: boolean | undefined;
  /** Marks the text area required for assistive technology; the label shows the asterisk. */
  required?: boolean | undefined;
  /** The field size, as the other inputs have it. Default `medium`. */
  size?: FieldSize | undefined;
  /** For a `<label htmlFor>` that names the text area. The list of suggestions is then named only by `aria-label`. */
  id?: string | undefined;
  /** What names the text area, and its list of suggestions, when there is no visible label. */
  "aria-label"?: string | undefined;
  /** The id of the element that names the text area and its list of suggestions, such as a field's label. */
  "aria-labelledby"?: string | undefined;
  /** The ids of the field's message and hint, read after the name. */
  "aria-describedby"?: string | undefined;
  /** The text area was left. */
  onBlur?: (() => void) | undefined;
  /** The `<textarea>`, for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLTextAreaElement> | undefined;
  /** Extra classes for the box around the text area and its list. Merged last. */
  className?: string | undefined;
}

/**
 * A text area that suggests people as you type their name after "@": the list filters as you type, the arrow keys
 * move through it, Enter or Tab writes the name into the text and Escape closes the list. The value is plain text,
 * so the app finds the mentions it needs in it. To a screen reader it is a text box whose suggestions are announced as
 * the arrow keys move through them.
 */
export const MentionsInput = ({
  value,
  onValueChange,
  suggestions,
  trigger = "@",
  onMention,
  maxSuggestions = 6,
  placeholder,
  rows = 4,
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
  className,
}: MentionsInputProps) => {
  const listId = useId();
  const area = useRef<HTMLTextAreaElement | null>(null);
  const [caret, setCaret] = useState(0);
  const [active, setActive] = useState(0);
  // The start of a mention whose list the person closed with Escape: it stays closed until they type another.
  const [dismissed, setDismissed] = useState<number | null>(null);
  // The list shows only while the text area has the focus: leaving it closes the list.
  const [focused, setFocused] = useState(false);

  const mention = findMention(value, caret, trigger);
  const query = mention?.query.toLowerCase() ?? "";
  const matches = mention
    ? suggestions
        .filter(
          (item) =>
            item.label.toLowerCase().includes(query) || (item.description?.toLowerCase().includes(query) ?? false),
        )
        .slice(0, maxSuggestions)
    : [];
  const isOpen = focused && mention !== null && matches.length > 0 && dismissed !== mention.start;
  const current = Math.min(active, Math.max(matches.length - 1, 0));
  const optionId = (index: number) => `${listId}-${String(index)}`;

  const choose = (item: MentionSuggestion) => {
    if (!mention) return;
    const next = applyMention(value, mention, item.label, caret, trigger);
    onValueChange(next.text);
    onMention?.(item);
    setCaret(next.caret);
    setActive(0);
    // The caret is put after the inserted name once React has written the new text.
    requestAnimationFrame(() => {
      area.current?.setSelectionRange(next.caret, next.caret);
      area.current?.focus();
    });
  };

  return (
    <div className={cn("relative", className)}>
      <textarea
        ref={(element) => {
          area.current = element;
          assignRef(inputRef, element);
        }}
        {...(id ? { id } : {})}
        {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
        {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
        {...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {})}
        // A text area may not take the combobox role, so it stays a textbox that points at its list while the list is
        // open: `aria-activedescendant` names the suggestion the arrow keys are on.
        aria-autocomplete="list"
        {...(isOpen ? { "aria-controls": listId, "aria-activedescendant": optionId(current) } : {})}
        aria-invalid={invalid || undefined}
        aria-required={required || undefined}
        rows={rows}
        placeholder={placeholder}
        disabled={disabled}
        value={value}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        className={cn(fieldControl({ size }), "block min-h-19 resize-y py-2.5 placeholder:text-fg-tertiary")}
        onChange={(event) => {
          const nextCaret = event.target.selectionStart;
          // A list closed with Escape opens again once that mention is gone or another one is being typed.
          if (dismissed !== null && findMention(event.target.value, nextCaret, trigger)?.start !== dismissed)
            setDismissed(null);
          setCaret(nextCaret);
          setActive(0);
          onValueChange(event.target.value);
        }}
        onSelect={(event) => {
          setCaret(event.currentTarget.selectionStart);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && isOpen && mention) {
            event.preventDefault();
            setDismissed(mention.start);
            return;
          }
          if (!isOpen) return;
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((current + 1) % matches.length);
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((current - 1 + matches.length) % matches.length);
          } else if (event.key === "Enter" || event.key === "Tab") {
            const item = matches[current];
            if (item) {
              event.preventDefault();
              choose(item);
            }
          }
        }}
        onFocus={() => {
          setFocused(true);
        }}
        onBlur={() => {
          setFocused(false);
          onBlur?.();
        }}
      />
      <ul
        id={listId}
        role="listbox"
        // Named like the text area: by its label when it has one, else by its `aria-label`.
        {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : ariaLabel ? { "aria-label": ariaLabel } : {})}
        hidden={!isOpen}
        className={cn(popup.popup, "absolute inset-x-0 top-full z-1200 m-0 mt-1 list-none", !isOpen && "hidden")}
        // The text area keeps the focus: a press on the list must not blur it, or the list would close before the
        // click that chooses.
        onMouseDown={(event) => {
          event.preventDefault();
        }}
      >
        {matches.map((item, index) => (
          // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- keyboard selection is owned by the textarea via aria-activedescendant
          <li
            key={item.id}
            id={optionId(index)}
            role="option"
            aria-selected={index === current}
            className={cn(popup.item, "flex-col items-start gap-0 data-[active]:bg-primary-light")}
            {...(index === current ? { "data-active": "", "data-highlighted": "" } : {})}
            onClick={() => {
              choose(item);
            }}
          >
            <span>{item.label}</span>
            {item.description ? <span className="text-caption text-fg-secondary">{item.description}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
};
