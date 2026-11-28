"use client";

import { cn } from "../../utils/cn";
import type { DateTimePickerLabels } from "./picker-labels";
import { clockOf, timeOf } from "./picker-values";

/**
 * The time controls: a readout of the time and a slider each for the hour, the
 * minute and (when the picker has them) the second. A range input is a native control, so
 * arrow keys step it by one and Home and End jump to its ends. The track is a pill and the thumb has the theme's
 * smallest radius, so a theme's radii reach them.
 */
const SLIDER = cn(
  "h-2.5 w-full cursor-pointer appearance-none rounded-pill bg-muted opacity-70 transition-opacity outline-none",
  "hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-40",
  "[&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-3.75 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-check [&::-webkit-slider-thumb]:bg-primary",
  "[&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-3.75 [&::-moz-range-thumb]:rounded-check [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-primary",
);

interface SliderRowProps {
  label: string;
  max: number;
  value: number;
  disabled: boolean;
  /** Where focus goes when the panel opens, if the panel has no calendar. */
  initialFocus?: boolean | undefined;
  onChange: (value: number) => void;
}

const SliderRow = ({ label, max, value, disabled, initialFocus = false, onChange }: SliderRowProps) => (
  <label className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-3 py-1.5 text-body-sm text-fg">
    <span>{label}</span>
    <input
      type="range"
      min={0}
      max={max}
      step={1}
      value={value}
      disabled={disabled}
      aria-label={label}
      className={SLIDER}
      {...(initialFocus ? { "data-initial-focus": "" } : {})}
      onChange={(event) => {
        onChange(event.currentTarget.valueAsNumber);
      }}
    />
  </label>
);

interface TimeSlidersProps {
  /** "HH:mm:ss" */
  time: string;
  withSeconds: boolean;
  labels: DateTimePickerLabels;
  /** No time can be set yet: a date and time with no day chosen. */
  disabled: boolean;
  /** Mark the first slider as where focus goes when the panel opens (a panel that is only a time). */
  focusFirst: boolean;
  onChange: (time: string) => void;
}

export const TimeSliders = ({ time, withSeconds, labels, disabled, focusFirst, onChange }: TimeSlidersProps) => {
  const { hour, minute, second } = clockOf(time);

  return (
    <div className="px-3 pt-2 pb-1">
      <div className="flex items-center justify-between py-1 text-body-sm text-fg">
        <span>{labels.time}</span>
        <span dir="ltr" className="font-medium tabular-nums">
          {withSeconds ? time : time.slice(0, 5)}
        </span>
      </div>
      <SliderRow
        label={labels.hour}
        max={23}
        value={hour}
        disabled={disabled}
        initialFocus={focusFirst}
        onChange={(next) => {
          onChange(timeOf(next, minute, second));
        }}
      />
      <SliderRow
        label={labels.minute}
        max={59}
        value={minute}
        disabled={disabled}
        onChange={(next) => {
          onChange(timeOf(hour, next, second));
        }}
      />
      {withSeconds ? (
        <SliderRow
          label={labels.second}
          max={59}
          value={second}
          disabled={disabled}
          onChange={(next) => {
            onChange(timeOf(hour, minute, next));
          }}
        />
      ) : null}
    </div>
  );
};
