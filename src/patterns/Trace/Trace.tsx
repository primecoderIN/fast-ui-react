"use client";

import { useId } from "react";
import { ChevronDown, CircleAlert, CircleCheck, Clock, LoaderCircle } from "lucide-react";
import { useControllableState } from "../../hooks/useControllableState";
import { cn } from "../../utils/cn";

/** Execution state of a single step in `Trace`. */
export type TraceStepStatus = "pending" | "running" | "success" | "error";

/** A single reasoning or tool-call step displayed inside `Trace`. */
export interface TraceStep {
  /** Stable unique identifier for the step. */
  id: string;
  /** Short step heading (e.g. `"Query customer billing ledger"`). */
  title: string;
  /** Current execution state controlling the status icon and tone. */
  status: TraceStepStatus;
  /** Optional formatted elapsed duration shown at the trailing edge (e.g. `"140 ms"`). */
  duration?: string | undefined;
  /** Optional supporting detail text rendered beneath `title`. */
  detail?: string | undefined;
}

/** Localized screen-reader status prefixes announced before each step title. */
export type TraceStatusLabels = Record<TraceStepStatus, string>;

/** Ready-made English screen-reader status labels for `Trace`. */
export const ENGLISH_TRACE_STATUS_LABELS: TraceStatusLabels = {
  pending: "Pending",
  running: "Running",
  success: "Succeeded",
  error: "Failed",
};

export interface TraceProps {
  /** Heading shown in the collapsible header button and used as the section's accessible name. */
  title: string;
  /** Sequential reasoning or tool-call steps to display. */
  steps: readonly TraceStep[];
  /** Controlled expanded state of the step list. */
  expanded?: boolean | undefined;
  /** Initial expanded state when uncontrolled. Default `true`. */
  defaultExpanded?: boolean | undefined;
  /** Called with the next expanded state when toggled. */
  onExpandedChange?: ((expanded: boolean) => void) | undefined;
  /** Localized screen-reader labels for each step status. Defaults to `ENGLISH_TRACE_STATUS_LABELS`. */
  statusLabels?: TraceStatusLabels | undefined;
  /** Extra classes on the `<section>` element, merged last. */
  className?: string | undefined;
}

const StepStatusIcon = ({ status }: { status: TraceStepStatus }) => {
  if (status === "success") return <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-success-solid" />;
  if (status === "error") return <CircleAlert aria-hidden="true" className="size-4 shrink-0 text-error-solid" />;
  if (status === "running") {
    return (
      <LoaderCircle
        aria-hidden="true"
        className="size-4 shrink-0 animate-spin text-primary motion-reduce:animate-none"
      />
    );
  }
  return <Clock aria-hidden="true" className="size-4 shrink-0 text-fg-tertiary" />;
};

/**
 * Collapsible AI reasoning and tool-execution trace viewer showing sequential steps, status icons (`pending`,
 * `running`, `success`, `error`), duration badges, and step details.
 */
export const Trace = ({
  title,
  steps,
  expanded,
  defaultExpanded = true,
  onExpandedChange,
  statusLabels = ENGLISH_TRACE_STATUS_LABELS,
  className,
}: TraceProps) => {
  const listId = useId();
  const [isExpanded, setIsExpanded] = useControllableState({
    value: expanded,
    defaultValue: defaultExpanded,
    onValueChange: onExpandedChange,
  });

  return (
    <section aria-label={title} className={cn("overflow-hidden rounded-lg border border-line bg-surface", className)}>
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={isExpanded ? listId : undefined}
        onClick={() => {
          setIsExpanded((previous) => !previous);
        }}
        className="flex w-full cursor-pointer items-center justify-between gap-2 border-0 bg-subtle/60 px-3.5 py-2.5 text-start text-caption font-semibold text-fg transition-colors hover:bg-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
      >
        <span className="flex items-center gap-2">
          <span>{title}</span>
          <span className="rounded-pill bg-surface px-2 py-0.5 text-micro font-medium text-fg-secondary tabular-nums">
            {steps.length}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn("size-4 text-fg-tertiary transition-transform duration-150", isExpanded && "rotate-180")}
        />
      </button>

      {isExpanded ? (
        <ol id={listId} className="m-0 list-none divide-y divide-line-subtle p-0">
          {steps.map((step) => (
            <li key={step.id} className="flex flex-col gap-1 px-3.5 py-2.5 text-caption">
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2">
                  <StepStatusIcon status={step.status} />
                  <span className="sr-only">{statusLabels[step.status]}: </span>
                  <span className="truncate font-medium text-fg">{step.title}</span>
                </span>
                {step.duration ? (
                  <span className="shrink-0 font-mono text-micro text-fg-tertiary tabular-nums">{step.duration}</span>
                ) : null}
              </div>
              {step.detail ? <p className="m-0 ps-6 text-caption text-fg-secondary">{step.detail}</p> : null}
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
};
