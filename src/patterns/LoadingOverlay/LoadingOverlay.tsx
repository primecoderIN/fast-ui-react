"use client";

import type { ReactNode } from "react";
import { Spinner, type SpinnerProps } from "../../components/Spinner/Spinner";
import { cn } from "../../utils/cn";

export interface LoadingOverlayProps {
  /** When true, veils the region with a centred spinner and makes the covered content inert. */
  loading: boolean;
  /** What is loading, e.g. "Refreshing invoices". Announced to screen readers and shown visibly when `showLabel` is true. */
  label: string;
  /** Show `label` visibly below the spinner in addition to announcing it. Defaults to `false`. */
  showLabel?: boolean | undefined;
  /** Softly blur the covered content behind the veil. Defaults to `false`. */
  blur?: boolean | undefined;
  /** Size of the centred spinner. Defaults to `"large"`. */
  size?: SpinnerProps["size"] | undefined;
  /** The region to cover while loading. */
  children: ReactNode;
  /** Classes for the outer container (the veil inherits its border radius). */
  className?: string | undefined;
}

/**
 * Covers one region of the page with a translucent veil and centred spinner while it refreshes. Sets `inert` on the
 * covered content and `aria-busy` on the region so keyboard focus, clicks and assistive technology cannot interact
 * with stale controls underneath.
 */
export const LoadingOverlay = ({
  loading,
  label,
  showLabel = false,
  blur = false,
  size = "large",
  children,
  className,
}: LoadingOverlayProps) => (
  <div aria-busy={loading || undefined} data-loading={loading ? "" : undefined} className={cn("relative", className)}>
    <div inert={loading}>{children}</div>
    {loading ? (
      <div
        className={cn(
          "absolute inset-0 z-10 flex flex-col items-center justify-center rounded-[inherit] bg-surface/85",
          blur && "backdrop-blur-[2px]",
        )}
      >
        {showLabel ? (
          <div role="status" className="flex flex-col items-center gap-2.5 px-4 text-center">
            <Spinner size={size} />
            <span className="text-body-sm font-medium text-fg">{label}</span>
          </div>
        ) : (
          <Spinner size={size} label={label} />
        )}
      </div>
    ) : null}
  </div>
);
