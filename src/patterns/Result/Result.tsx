"use client";

import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, Lock, SearchX, TriangleAlert } from "lucide-react";
import { StateIcon } from "../../components/StateIcon/StateIcon";
import type { ToneName } from "../../types/tone";
import { cn } from "../../utils/cn";

export type ResultStatus = "success" | "error" | "warning" | "info" | "not-found" | "forbidden";

const STATUS_SPEC: Record<ResultStatus, { tone: ToneName; icon: ReactNode }> = {
  success: { tone: "success", icon: <CircleCheck /> },
  error: { tone: "error", icon: <CircleAlert /> },
  warning: { tone: "warning", icon: <TriangleAlert /> },
  info: { tone: "info", icon: <Info /> },
  "not-found": { tone: "neutral", icon: <SearchX /> },
  forbidden: { tone: "error", icon: <Lock /> },
};

export interface ResultProps {
  /** Outcome kind: picks the default glyph and disc colour. Defaults to `"info"`. */
  status?: ResultStatus | undefined;
  /** The outcome headline, e.g. "Payment complete" or "Page not found". */
  title: string;
  /** Supporting explanation beneath the title. */
  description?: string | undefined;
  /** Custom glyph on the state disc; overrides the default icon for `status`. */
  icon?: ReactNode | undefined;
  /** Action buttons shown below the description, e.g. "Go home" and "Try again". */
  actions?: ReactNode | undefined;
  /** Extra details below the actions, such as an order summary, error code or checklist. */
  children?: ReactNode | undefined;
  /** Heading element used for `title` so it fits the page outline. Defaults to `"h2"`. */
  headingLevel?: "h1" | "h2" | "h3" | undefined;
  /**
   * Whether assistive technology announces the outcome as a live region: `"none"` (default, for a full-page outcome),
   * `"polite"` (`role="status"`), or `"assertive"` (`role="alert"`).
   */
  announce?: "none" | "polite" | "assertive" | undefined;
  /** Classes for the outer container. */
  className?: string | undefined;
}

/**
 * A full-page or section outcome: a large tinted state glyph, a heading, a description, optional actions and extra
 * detail. Use it for completion screens, error pages, 404 not-found and 403 access-denied views; use EmptyState when
 * a list or view simply has no items yet.
 */
export const Result = ({
  status = "info",
  title,
  description,
  icon,
  actions,
  children,
  headingLevel = "h2",
  announce = "none",
  className,
}: ResultProps) => {
  const spec = STATUS_SPEC[status];
  const Heading = headingLevel;
  const role = announce === "assertive" ? "alert" : announce === "polite" ? "status" : undefined;

  return (
    <div
      role={role}
      data-status={status}
      className={cn("flex flex-col items-center justify-center px-6 py-12 text-center", className)}
    >
      <StateIcon icon={icon ?? spec.icon} tone={spec.tone} size="medium" />
      <Heading className="m-0 mt-5 text-h2 text-fg">{title}</Heading>
      {description ? <p className="m-0 mt-2 max-w-md text-body text-fg-secondary">{description}</p> : null}
      {actions ? <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{actions}</div> : null}
      {children ? <div className="mt-6 w-full max-w-lg text-start">{children}</div> : null}
    </div>
  );
};
