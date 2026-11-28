"use client";

import { createElement, type CSSProperties, type HTMLAttributes } from "react";
import { cn } from "../../utils/cn";
import { GAP, type LayoutElement, type LayoutGap } from "../../utils/layout";

const COLUMNS = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
  12: "grid-cols-12",
} as const;

export interface GridProps extends HTMLAttributes<HTMLElement> {
  /** A fixed number of equal columns. Give this or `minColumnWidth`. */
  columns?: keyof typeof COLUMNS | undefined;
  /**
   * As many equal columns as fit, none narrower than this CSS length (`"16rem"`, `"240px"`): the grid wraps by
   * itself on a narrow screen, with no breakpoints. Wins over `columns`.
   */
  minColumnWidth?: string | undefined;
  /** The space between cells, in steps of 4px: 4 is 16px. Default 4. */
  gap?: LayoutGap | undefined;
  /** The element: a `div` (default), or a landmark or list where the grid is one. */
  as?: LayoutElement | undefined;
}

/**
 * Children in equal columns: a set number (`columns`) or as many as fit (`minColumnWidth`, for cards that should
 * wrap). A child that must span columns or rows is the app's own CSS to say.
 */
export const Grid = ({ columns = 1, minColumnWidth, gap = 4, as = "div", className, style, ...props }: GridProps) => {
  const fitStyle: CSSProperties | undefined = minColumnWidth
    ? { gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${minColumnWidth}), 1fr))` }
    : undefined;

  return createElement(as, {
    ...props,
    style: fitStyle ? { ...fitStyle, ...style } : style,
    className: cn(
      "grid min-w-0",
      minColumnWidth ? undefined : COLUMNS[columns],
      GAP[gap],
      (as === "ul" || as === "ol") && "m-0 list-none p-0",
      className,
    ),
  });
};
