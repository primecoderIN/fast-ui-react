"use client";

import { createElement, type HTMLAttributes } from "react";
import { cn } from "../../utils/cn";
import type { LayoutElement } from "../../utils/layout";

const SIZE = {
  /** 720px: reading text. */
  narrow: "max-w-180",
  /** `--fast-container-max`, 1200px unless a theme sets it. */
  default: "max-w-(--fast-container-max)",
  /** 1440px: dashboards. */
  wide: "max-w-360",
  /** The whole width. */
  full: "max-w-none",
} as const;

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  size?: keyof typeof SIZE | undefined;
  /** The element: a `div` (default), or a landmark where the container is one. */
  as?: LayoutElement | undefined;
}

/** A page's content, centred, no wider than `size`, with room at both edges on a narrow screen. */
export const Container = ({ size = "default", as = "div", className, ...props }: ContainerProps) =>
  createElement(as, { ...props, className: cn("mx-auto w-full min-w-0 px-4 md:px-6", SIZE[size], className) });
