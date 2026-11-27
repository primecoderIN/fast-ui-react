"use client";

import { Progress } from "@base-ui/react/progress";
import { cn } from "../../utils/cn";

export interface ProgressBarProps {
  /** What is in progress, e.g. "Loading". */
  label: string;
  /**
   * What a screen reader says in place of a value, after the label, e.g. "Loading the list". The bar has no value
   * (it cannot say how far), so without this it has no value text at all and a screen reader announces the label
   * and the progress bar.
   */
  valueText?: string | undefined;
  /** Classes for the bar, e.g. a margin. */
  className?: string | undefined;
}

/**
 * A thin bar with a block sliding across it: something is loading, with no way to say how far. For a visitor who
 * asks for reduced motion the block does not move: the whole bar shows, faded.
 */
export const ProgressBar = ({ label, valueText, className }: ProgressBarProps) => (
  <Progress.Root
    value={null}
    aria-label={label}
    // Base UI's own text for a bar with no value is English ("indeterminate progress"), and its
    // `getAriaValueText` always writes the attribute, even empty. Passing the attribute itself replaces Base UI's,
    // and when it is undefined the bar has none.
    aria-valuetext={valueText}
    className={cn("block w-full", className)}
  >
    <Progress.Track className="relative block h-0.5 overflow-hidden bg-primary-light">
      {/* Placed with a logical offset, so the block travels the way the text runs (see `slide` in theme.css). The
          global reduced-motion rule would leave it at its start, outside the track, so it gets a still look. */}
      <Progress.Indicator className="absolute inset-y-0 inset-s-[-40%] w-2/5 animate-slide bg-primary motion-reduce:inset-s-0 motion-reduce:w-full motion-reduce:animate-none motion-reduce:opacity-50" />
    </Progress.Track>
  </Progress.Root>
);
