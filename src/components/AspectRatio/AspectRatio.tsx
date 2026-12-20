"use client";

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "../../utils/cn";

export interface AspectRatioProps extends ComponentPropsWithoutRef<"div"> {
  /** Width divided by height, e.g. `16 / 9`, `4 / 3` or `1`. Falls back to `1` if not positive and finite. */
  ratio: number;
  /** Media or content fitted to the ratio box. */
  children: ReactNode;
}

/**
 * Holds a container to a fixed aspect ratio (16:9, 4:3, 1:1) for images, video, maps or embeds. Direct media
 * children fill the box cleanly.
 */
export const AspectRatio = ({ ratio, className, style, children, ...rest }: AspectRatioProps) => {
  const safeRatio = Number.isFinite(ratio) && ratio > 0 ? ratio : 1;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden [&>iframe]:size-full [&>iframe]:border-0 [&>img]:size-full [&>img]:object-cover [&>video]:size-full [&>video]:object-cover",
        className,
      )}
      style={{ aspectRatio: String(safeRatio), ...style }}
      {...rest}
    >
      {children}
    </div>
  );
};
