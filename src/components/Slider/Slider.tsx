"use client";

import { useLayoutEffect, useRef } from "react";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cn } from "../../utils/cn";

/** The thumb: a white disc with a teal ring, which grows a focus ring from the keyboard. Also the colour picker's. */
export const SLIDER_THUMB = [
  "box-border block size-4.5 rounded-full border-2 border-primary bg-surface shadow-sm outline-none",
  "transition-[box-shadow,scale] duration-150 ease-standard",
  "has-focus-visible:ring-3 has-focus-visible:ring-primary/30 data-dragging:scale-110",
  "data-disabled:border-fg-disabled data-disabled:bg-subtle",
].join(" ");

/** A slider's value: one number, or the numbers of a range (a thumb each). */
type SliderValue = number | readonly number[];

export interface SliderProps<TValue extends SliderValue = number> {
  /** One number for one thumb, an array for a range (a thumb for each number, kept in order). */
  value: TValue;
  /** Called while the thumb moves, with a number (one thumb) or an array (a range). */
  onValueChange: (value: TValue extends number ? number : number[]) => void;
  /** Called once a drag or key press ends: the moment to save, where `onValueChange` would be too often. */
  onValueCommitted?: ((value: TValue extends number ? number : number[]) => void) | undefined;
  /** The least value, at the start of the track (Home goes there). Default 0. */
  min?: number | undefined;
  /** The greatest value, at the end of the track (End goes there). Default 100. */
  max?: number | undefined;
  /** What one arrow key press changes. Default 1. */
  step?: number | undefined;
  /** What Page Up and Page Down (or Shift and an arrow) change. Default 10. */
  largeStep?: number | undefined;
  /** The least distance between two thumbs of a range, in steps. */
  minStepsBetweenValues?: number | undefined;
  /** Greys the slider out; its thumbs cannot be moved or focused. */
  disabled?: boolean | undefined;
  /** Marks each thumb's range input invalid (`aria-invalid`) for assistive technology. */
  invalid?: boolean | undefined;
  /** Writes a value as text for a screen reader, e.g. `(text) => `${text} km``. The number as formatted if omitted. */
  getValueText?: ((formattedValue: string, value: number, index: number) => string) | undefined;
  /** The thumb's name, for one thumb with no label element of its own. A range names each thumb with `thumbLabels`. */
  "aria-label"?: string | undefined;
  /** The id of the element that names the slider, such as a field's label. */
  "aria-labelledby"?: string | undefined;
  /** The ids of the field's message and hint, read after the name. Given to each thumb's range input. */
  "aria-describedby"?: string | undefined;
  /** Names the thumbs of a range in order, e.g. ["Minimum price", "Maximum price"]. */
  thumbLabels?: readonly string[] | undefined;
  /** The field's name in a submitted form. */
  name?: string | undefined;
  /** The slider was left. */
  onBlur?: (() => void) | undefined;
  /**
   * The id of the first thumb's element: the `<div>` drawn on the track, not the range input inside it, whose id
   * Base UI sets. So a `<label htmlFor>` cannot name the slider; name it with `aria-labelledby` or `aria-label`.
   */
  id?: string | undefined;
  /** Classes for the slider's outer element (the full-width group around the track), merged last. */
  className?: string | undefined;
}

/**
 * A slider for a number between `min` and `max`, or for a range of two. The arrow keys move a thumb by `step`,
 * Page Up and Page Down by `largeStep`, Home and End to the ends; dragging the track moves the nearest thumb.
 * It follows the page's direction: in right to left the minimum is at the right.
 */
export const Slider = <TValue extends SliderValue = number>({
  value,
  onValueChange,
  onValueCommitted,
  min = 0,
  max = 100,
  step = 1,
  largeStep,
  minStepsBetweenValues,
  disabled = false,
  invalid = false,
  getValueText,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  thumbLabels,
  name,
  onBlur,
  id,
  className,
}: SliderProps<TValue>) => {
  const thumbs = typeof value === "number" ? 1 : value.length;
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const markedInvalid = useRef(new WeakSet<HTMLInputElement>());

  // Base UI gives the range inputs `aria-invalid` only from a Field around the slider, and passes no other attribute
  // to them, so a slider on its own marks them here. An attribute a Field set is left to the Field.
  useLayoutEffect(() => {
    for (const input of inputs.current.slice(0, thumbs)) {
      if (!input) continue;
      if (invalid && !input.hasAttribute("aria-invalid")) {
        input.setAttribute("aria-invalid", "true");
        markedInvalid.current.add(input);
      } else if (!invalid && markedInvalid.current.has(input)) {
        input.removeAttribute("aria-invalid");
        markedInvalid.current.delete(input);
      }
    }
  });

  return (
    <BaseSlider.Root
      value={value as number | number[]}
      onValueChange={(next) => {
        (onValueChange as (value: number | number[]) => void)(next);
      }}
      {...(onValueCommitted
        ? {
            onValueCommitted: (next: number | number[]) => {
              (onValueCommitted as (value: number | number[]) => void)(next);
            },
          }
        : {})}
      min={min}
      max={max}
      step={step}
      {...(largeStep === undefined ? {} : { largeStep })}
      {...(minStepsBetweenValues === undefined ? {} : { minStepsBetweenValues })}
      disabled={disabled}
      {...(name ? { name } : {})}
      {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
      className={cn("w-full", className)}
    >
      <BaseSlider.Control className="flex w-full touch-none items-center py-2 select-none data-disabled:cursor-not-allowed">
        <BaseSlider.Track className="relative h-1.5 w-full rounded-pill bg-line data-disabled:bg-subtle">
          <BaseSlider.Indicator className="rounded-pill bg-primary data-disabled:bg-fg-disabled" />
          {Array.from({ length: thumbs }, (_, index) => (
            <BaseSlider.Thumb
              key={index}
              index={index}
              inputRef={(input: HTMLInputElement | null) => {
                inputs.current[index] = input;
              }}
              {...(index === 0 && id ? { id } : {})}
              {...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {})}
              {...(thumbLabels?.[index] ? { "aria-label": thumbLabels[index] } : {})}
              {...(thumbs === 1 && ariaLabel && !thumbLabels?.[0] ? { "aria-label": ariaLabel } : {})}
              {...(getValueText ? { getAriaValueText: getValueText } : {})}
              {...(onBlur
                ? {
                    onBlur: () => {
                      onBlur();
                    },
                  }
                : {})}
              className={cn(SLIDER_THUMB, "cursor-grab data-disabled:cursor-not-allowed data-dragging:cursor-grabbing")}
            />
          ))}
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
};
