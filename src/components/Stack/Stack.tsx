"use client";

import { createElement, type HTMLAttributes } from "react";
import { cn } from "../../utils/cn";
import {
  ALIGN,
  GAP,
  JUSTIFY,
  type LayoutAlign,
  type LayoutElement,
  type LayoutGap,
  type LayoutJustify,
} from "../../utils/layout";

export interface StackProps extends HTMLAttributes<HTMLElement> {
  /** A column (default) or a row. */
  direction?: "column" | "row" | undefined;
  /** The space between children, in steps of 4px: 4 is 16px. Default 4. */
  gap?: LayoutGap | undefined;
  /** Where children sit across the direction. Default `stretch` in a column and `center` in a row. */
  align?: LayoutAlign | undefined;
  /** Where children sit along the direction. Default `start`. */
  justify?: LayoutJustify | undefined;
  /** Let a row of children wrap onto more lines. */
  wrap?: boolean | undefined;
  /** The element: a `div` (default), or a landmark or list where the stack is one. */
  as?: LayoutElement | undefined;
}

/**
 * Children in a row or a column with a gap between them: the layout most of a page is. It sets no colour, size or
 * padding of its own. In a right-to-left page a row runs right to left.
 */
export const Stack = ({
  direction = "column",
  gap = 4,
  align,
  justify = "start",
  wrap = false,
  as = "div",
  className,
  ...props
}: StackProps) =>
  createElement(as, {
    ...props,
    className: cn(
      "flex min-w-0",
      direction === "row" ? "flex-row" : "flex-col",
      GAP[gap],
      ALIGN[align ?? (direction === "row" ? "center" : "stretch")],
      JUSTIFY[justify],
      wrap && "flex-wrap",
      // A list keeps no bullets or indent of its own.
      (as === "ul" || as === "ol") && "m-0 list-none p-0",
      className,
    ),
  });
