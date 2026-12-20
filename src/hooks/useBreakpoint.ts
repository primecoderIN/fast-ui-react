"use client";

import type { BreakpointName, BreakpointState } from "./breakpoints";
import { useMediaQuery } from "./useMediaQuery";

export type { BreakpointName, BreakpointState };

const ORDER: readonly BreakpointName[] = ["base", "sm", "md", "lg", "xl", "2xl"];

const atLeast = (current: BreakpointName, target: BreakpointName): boolean =>
  ORDER.indexOf(current) >= ORDER.indexOf(target);

/**
 * Tracks the active Tailwind CSS 4 responsive breakpoint (`sm`, `md`, `lg`, `xl`, `2xl`) using media queries,
 * re-rendering only when a breakpoint boundary is crossed. SSR- and hydration-safe (`"base"` by default on the server).
 */
export const useBreakpoint = (serverBreakpoint: BreakpointName = "base"): BreakpointState => {
  const sm = useMediaQuery("(min-width: 40rem)", atLeast(serverBreakpoint, "sm"));
  const md = useMediaQuery("(min-width: 48rem)", atLeast(serverBreakpoint, "md"));
  const lg = useMediaQuery("(min-width: 64rem)", atLeast(serverBreakpoint, "lg"));
  const xl = useMediaQuery("(min-width: 80rem)", atLeast(serverBreakpoint, "xl"));
  const xxl = useMediaQuery("(min-width: 96rem)", atLeast(serverBreakpoint, "2xl"));

  let current: BreakpointName = "base";
  if (xxl) current = "2xl";
  else if (xl) current = "xl";
  else if (lg) current = "lg";
  else if (md) current = "md";
  else if (sm) current = "sm";

  return { current, sm, md, lg, xl, "2xl": xxl };
};
