"use client";

import { Progress } from "@base-ui/react/progress";
import { cn } from "../../utils/cn";

interface ProgressBarProps {
  /** What is in progress, e.g. "Loading". */
  label: string;
  className?: string;
}

/** A thin bar with a block sliding across it: something is loading, with no way to say how far. */
export const ProgressBar = ({ label, className }: ProgressBarProps) => (
  <Progress.Root value={null} aria-label={label} className={cn("block w-full", className)}>
    <Progress.Track className="relative block h-0.5 overflow-hidden bg-primary-light">
      {/* Placed with a logical offset, so the block travels the way the text runs (see `slide` in theme.css). */}
      <Progress.Indicator className="absolute inset-y-0 inset-s-[-40%] w-2/5 animate-slide bg-primary" />
    </Progress.Track>
  </Progress.Root>
);
