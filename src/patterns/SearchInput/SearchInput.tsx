"use client";

import { useRef } from "react";
import { Input } from "@base-ui/react/input";
import { Search, X } from "lucide-react";
import { Button } from "../../components/Button/Button";
import { cn } from "../../utils/cn";
import { fieldControl, fieldInput } from "../FormField/field-styles";
import type { FieldSize } from "../FormField/field-types";

export interface SearchInputProps {
  /** The search text. */
  value: string;
  /** Called with the whole text as each key is pressed, and with "" when the clear button empties it. Debounce it yourself. */
  onValueChange: (value: string) => void;
  /** Shown while the input is empty, e.g. "Search projects". It does not name the input: give `aria-label`. */
  placeholder?: string | undefined;
  /** Accessible name of the input. */
  "aria-label": string;
  /** Accessible name of the clear button that appears once there is text. */
  clearLabel: string;
  /** The box's height: "small" 32px, "medium" 42px (the default), "large" 46px, as the other fields. */
  size?: FieldSize | undefined;
  /** Greys the box out; the input cannot be focused and the clear button is not shown. */
  disabled?: boolean | undefined;
  /** Classes for the box around the input, merged last. */
  className?: string | undefined;
}

/**
 * Figma's search input: a magnifier at the start and, once there is text, a
 * clear button at the end. It is the box every input uses (`fieldControl`), so
 * it hovers, focuses and disables like them and lines up beside a FormTextField
 * in a filter bar. Controlled; the caller debounces.
 */
export const SearchInput = ({
  value,
  onValueChange: onChange,
  placeholder,
  "aria-label": ariaLabel,
  clearLabel,
  size = "medium",
  disabled = false,
  className,
}: SearchInputProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      className={cn(fieldControl({ size }), "gap-2", className)}
      data-disabled={disabled || undefined}
    >
      <Search aria-hidden="true" />
      <Input
        ref={inputRef}
        type="search"
        // The browser's own clear button would sit beside ours.
        className={cn(fieldInput, "[&::-webkit-search-cancel-button]:appearance-none")}
        aria-label={ariaLabel}
        placeholder={placeholder}
        disabled={disabled}
        value={value}
        onValueChange={onChange}
      />
      {value && !disabled ? (
        <Button
          variant="subtle"
          size="small"
          aria-label={clearLabel}
          icon={<X />}
          className="-me-1.5 text-fg-secondary not-data-disabled:hover:text-fg"
          onClick={() => {
            onChange("");
            // The button goes away with the text; keep focus in the field instead of losing it.
            inputRef.current?.focus();
          }}
        />
      ) : null}
    </div>
  );
};
