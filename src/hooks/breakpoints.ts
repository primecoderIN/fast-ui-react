/** Tailwind CSS 4 default responsive breakpoint names (`base` is below `sm`). */
export type BreakpointName = "base" | "sm" | "md" | "lg" | "xl" | "2xl";

/** Minimum viewport width in pixels for each Tailwind CSS 4 breakpoint. */
export const BREAKPOINT_MIN_WIDTH = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

/** Active responsive breakpoint summary returned by `useBreakpoint()`. */
export interface BreakpointState {
  /** The largest active breakpoint (`"base"` below 640px, up to `"2xl"` at 1536px+). */
  current: BreakpointName;
  /** `true` when viewport width is at least `640px` (`40rem`). */
  sm: boolean;
  /** `true` when viewport width is at least `768px` (`48rem`). */
  md: boolean;
  /** `true` when viewport width is at least `1024px` (`64rem`). */
  lg: boolean;
  /** `true` when viewport width is at least `1280px` (`80rem`). */
  xl: boolean;
  /** `true` when viewport width is at least `1536px` (`96rem`). */
  "2xl": boolean;
}

/** Resolves the active Tailwind CSS 4 breakpoint name for a viewport width in pixels. */
export const resolveBreakpoint = (width: number): BreakpointName => {
  if (width >= BREAKPOINT_MIN_WIDTH["2xl"]) return "2xl";
  if (width >= BREAKPOINT_MIN_WIDTH.xl) return "xl";
  if (width >= BREAKPOINT_MIN_WIDTH.lg) return "lg";
  if (width >= BREAKPOINT_MIN_WIDTH.md) return "md";
  if (width >= BREAKPOINT_MIN_WIDTH.sm) return "sm";
  return "base";
};

/** Computes a full `BreakpointState` snapshot from a viewport width in pixels. */
export const breakpointStateFromWidth = (width: number): BreakpointState => ({
  current: resolveBreakpoint(width),
  sm: width >= BREAKPOINT_MIN_WIDTH.sm,
  md: width >= BREAKPOINT_MIN_WIDTH.md,
  lg: width >= BREAKPOINT_MIN_WIDTH.lg,
  xl: width >= BREAKPOINT_MIN_WIDTH.xl,
  "2xl": width >= BREAKPOINT_MIN_WIDTH["2xl"],
});
