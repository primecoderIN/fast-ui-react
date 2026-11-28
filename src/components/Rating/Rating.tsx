"use client";

import { useId, useState, type Ref } from "react";
import { Star } from "lucide-react";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";

/** A star: grey, or amber and filled while it is part of the rating shown (`data-filled`). */
const starIcon = cva("text-line-strong data-filled:fill-warning-solid data-filled:text-warning-solid", {
  variants: { size: { small: "size-4", medium: "size-5", large: "size-6.5" } },
  defaultVariants: { size: "medium" },
});

/**
 * The box of a star that can be chosen: at least 24px square, the least target size (WCAG 2.5.8), with the star in
 * its middle. A large star is bigger than that already and needs no box.
 */
const starTarget = cva(
  "relative inline-flex cursor-pointer items-center justify-center rounded-sm has-focus-visible:ring-2 has-focus-visible:ring-focus",
  {
    variants: { size: { small: "size-6", medium: "size-6", large: "" } },
    defaultVariants: { size: "medium" },
  },
);

/** The row of stars that can be chosen: the 24px boxes of the smaller sizes touch; large stars keep 2px apart. */
const starRow = cva("inline-flex items-center", {
  variants: { size: { small: "", medium: "", large: "gap-0.5" } },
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
  /** Dims the stars, which cannot be chosen or focused. */
  disabled?: boolean | undefined;
  /** Pressing the chosen star again sets the rating back to 0. */
  clearable?: boolean | undefined;
  /**
   * The stars' size: small 16px, medium 20px (the default), large 26px. Small and medium stars that can be chosen
   * each sit in a 24px box, the least size of a target, so they stand further apart than read-only ones.
   */
  size?: "small" | "medium" | "large" | undefined;
  /** Marks the group invalid for assistive technology. */
  invalid?: boolean | undefined;
  /** Marks the group required for assistive technology; a field's label shows the asterisk. */
  required?: boolean | undefined;
  /** What a rating of `value` out of `max` is called, e.g. `(n, max) => "3 of 5 stars"`. It names each star and the shown rating. */
  getValueLabel: (value: number, max: number) => string;
  /** The field's name in a submitted form. */
  name?: string | undefined;
  /** Accessible name of the group, e.g. "Rate this order". */
  "aria-label"?: string | undefined;
  /**
   * The id of the element that names the group, such as a field's label. A read-only rating adds the rating shown
   * to that name.
   */
  "aria-labelledby"?: string | undefined;
  /** The ids of the field's message and hint, read after the name. */
  "aria-describedby"?: string | undefined;
  /** The group was left. */
  onBlur?: (() => void) | undefined;
  /** The first star's radio input, for a form library to focus the first invalid field. */
  inputRef?: Ref<HTMLInputElement> | undefined;
  /** Classes for the row of stars, merged last. */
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
  required = false,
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
  const valueId = useId();
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value;
  const stars = Array.from({ length: max }, (_, index) => index + 1);
  const isStatic = readOnly || onValueChange === undefined;

  const drawn = stars.map((star) => (
    <Star key={star} aria-hidden="true" data-filled={star <= shown || undefined} className={starIcon({ size })} />
  ));

  if (isStatic) {
    const valueLabel = getValueLabel(value, max);
    return (
      <span
        role="img"
        // Named by the field's label and then the rating, as the colour picker's button is.
        {...(ariaLabelledBy
          ? { "aria-labelledby": `${ariaLabelledBy} ${valueId}` }
          : { "aria-label": `${ariaLabel ? `${ariaLabel}: ` : ""}${valueLabel}` })}
        {...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {})}
        className={cn("inline-flex items-center gap-0.5", className)}
      >
        {ariaLabelledBy ? (
          <span id={valueId} hidden>
            {valueLabel}
          </span>
        ) : null}
        {drawn}
      </span>
    );
  }

  return (
    // oxlint-disable-next-line jsx-a11y/interactive-supports-focus -- keyboard focus moves across the native <input type="radio"> elements inside
    <div
      role="radiogroup"
      {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
      {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
      {...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {})}
      aria-invalid={invalid || undefined}
      aria-required={required || undefined}
      className={cn(starRow({ size }), className)}
      onMouseLeave={() => {
        setHovered(0);
      }}
      onBlur={(event) => {
        // Focus moving from one star to the next stays inside the group.
        if (!event.currentTarget.contains(event.relatedTarget)) onBlur?.();
      }}
    >
      {stars.map((star) => (
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- hover preview only; interaction is on the native radio input inside
        <label
          key={star}
          className={cn(starTarget({ size }), disabled && "cursor-not-allowed opacity-48")}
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
              // A radio cannot be unchecked by clicking it, so a click on the chosen star is its own case. The
              // preview under the pointer goes too, or the cleared stars would stay filled until the pointer leaves.
              if (clearable && value === star) {
                setHovered(0);
                onValueChange(0);
              }
            }}
          />
          {drawn[star - 1]}
        </label>
      ))}
    </div>
  );
};
