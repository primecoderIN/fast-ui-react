"use client";

import { useId, useState, type Ref } from "react";
import { Star } from "lucide-react";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";

const starSize = cva("", {
  variants: { size: { small: "size-4", medium: "size-5", large: "size-6.5" } },
  defaultVariants: { size: "medium" },
});

export interface RatingProps {
  /** The rating, from 0 (none) to `max`. */
  value: number;
  /** Called with the new rating. Leave it out, or set `readOnly`, to only show a rating. */
  onValueChange?: ((value: number) => void) | undefined;
  /** How many stars. Default 5. */
  max?: number | undefined;
  /** Show the rating without letting it change: the stars are an image, not controls. */
  readOnly?: boolean | undefined;
  disabled?: boolean | undefined;
  /** Pressing the chosen star again sets the rating back to 0. */
  clearable?: boolean | undefined;
  size?: "small" | "medium" | "large" | undefined;
  /** Marks the group invalid for assistive technology. */
  invalid?: boolean | undefined;
  /** What a rating of `value` out of `max` is called, e.g. `(n, max) => "3 of 5 stars"`. It names each star and the shown rating. */
  getValueLabel: (value: number, max: number) => string;
  /** The field's name in a submitted form. */
  name?: string | undefined;
  /** Accessible name of the group, e.g. "Rate this order". */
  "aria-label"?: string | undefined;
  /** The id of the element that names the group, such as a field's label. */
  "aria-labelledby"?: string | undefined;
  /** The ids of the field's message and hint, read after the name. */
  "aria-describedby"?: string | undefined;
  /** The group was left. */
  onBlur?: (() => void) | undefined;
  /** The first star's radio input, for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLInputElement> | undefined;
  className?: string | undefined;
}

/**
 * A rating of stars. Each star is a radio button, so the arrow keys move and choose, Tab enters the group once,
 * and a screen reader announces each star by `getValueLabel`. The stars under the pointer preview the choice.
 * With `readOnly` it is an image that shows the rating. Whole stars only.
 */
export const Rating = ({
  value,
  onValueChange,
  max = 5,
  readOnly = false,
  disabled = false,
  clearable = false,
  size = "medium",
  invalid = false,
  getValueLabel,
  name,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  onBlur,
  inputRef,
  className,
}: RatingProps) => {
  const groupName = useId();
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value;
  const stars = Array.from({ length: max }, (_, index) => index + 1);
  const isStatic = readOnly || onValueChange === undefined;

  const drawn = stars.map((star) => (
    <Star
      key={star}
      aria-hidden="true"
      className={cn(starSize({ size }), star <= shown ? "fill-warning-solid text-warning-solid" : "text-line-strong")}
    />
  ));

  if (isStatic) {
    return (
      <span
        role="img"
        aria-label={`${ariaLabel ? `${ariaLabel}: ` : ""}${getValueLabel(value, max)}`}
        className={cn("inline-flex items-center gap-0.5", className)}
      >
        {drawn}
      </span>
    );
  }

  return (
    <div
      role="radiogroup"
      {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
      {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
      {...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {})}
      aria-invalid={invalid || undefined}
      className={cn("inline-flex items-center gap-0.5", className)}
      onMouseLeave={() => {
        setHovered(0);
      }}
      onBlur={(event) => {
        // Focus moving from one star to the next stays inside the group.
        if (!event.currentTarget.contains(event.relatedTarget)) onBlur?.();
      }}
    >
      {stars.map((star) => (
        <label
          key={star}
          className={cn(
            "relative inline-flex cursor-pointer rounded-sm has-focus-visible:ring-2 has-focus-visible:ring-focus",
            disabled && "cursor-not-allowed opacity-48",
          )}
          onMouseEnter={() => {
            if (!disabled) setHovered(star);
          }}
        >
          <input
            type="radio"
            name={name ?? groupName}
            value={star}
            checked={value === star}
            disabled={disabled}
            aria-label={getValueLabel(star, max)}
            ref={star === 1 ? inputRef : undefined}
            className="absolute inset-0 size-full cursor-[inherit] appearance-none opacity-0"
            onChange={() => {
              onValueChange(star);
            }}
            onClick={() => {
              // A radio cannot be unchecked by clicking it, so a click on the chosen star is its own case.
              if (clearable && value === star) onValueChange(0);
            }}
          />
          {drawn[star - 1]}
        </label>
      ))}
    </div>
  );
};
