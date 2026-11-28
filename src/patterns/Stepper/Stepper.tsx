"use client";

import { Check, CircleAlert } from "lucide-react";
import { cn } from "../../utils/cn";

export interface StepperStep {
  /** Identifies the step. */
  id: string;
  label: string;
  /** A line under the label, e.g. "Name and address". */
  description?: string | undefined;
  /** The step needs attention (its form has an error). It is drawn red, and `labels.error` is read with it. */
  error?: boolean | undefined;
}

/** The words a screen reader hears with the state of a step. The design system has no i18n, so the caller supplies them. */
export interface StepperLabels {
  /** Read after the name of a step that is done, e.g. "Completed". */
  completed: string;
  /** Read after the name of a step with `error`, e.g. "Needs attention". */
  error?: string | undefined;
}

export interface StepperProps {
  steps: readonly StepperStep[];
  /** The index of the step the person is on: those before it are done, those after it are ahead. */
  current: number;
  labels: StepperLabels;
  /** A row (default) or a column. */
  orientation?: "horizontal" | "vertical" | undefined;
  /** Makes the steps that are done buttons, so the person can go back to one. Called with its index. */
  onStepClick?: ((index: number) => void) | undefined;
  /** Accessible name of the list, e.g. "Checkout progress". */
  "aria-label": string;
  className?: string | undefined;
}

type Status = "complete" | "current" | "upcoming" | "error";

const INDICATOR: Record<Status, string> = {
  complete: "bg-primary text-on-primary",
  current: "border-2 border-primary bg-surface text-primary-text",
  upcoming: "border border-line-strong bg-surface text-fg-secondary",
  error: "bg-error-solid text-on-destructive",
};

/**
 * The steps of a process and where the person is in it: done, current, ahead. An ordered list, so a screen reader
 * announces "step 2 of 4"; the current step is `aria-current="step"` and a step that is done says so through
 * `labels.completed`. With `onStepClick` the steps that are done are buttons that go back.
 */
export const Stepper = ({
  steps,
  current,
  labels,
  orientation = "horizontal",
  onStepClick,
  "aria-label": ariaLabel,
  className,
}: StepperProps) => {
  const isVertical = orientation === "vertical";

  return (
    <ol
      aria-label={ariaLabel}
      className={cn("m-0 flex list-none p-0", isVertical ? "flex-col" : "w-full items-start gap-2", className)}
    >
      {steps.map((step, index) => {
        // The current step stays `aria-current` when it also has an error: the error decides only how it is drawn.
        const isCurrent = index === current;
        const status: Status = step.error ? "error" : index < current ? "complete" : isCurrent ? "current" : "upcoming";
        const isLast = index === steps.length - 1;
        const isDone = index < current;
        const statusText = status === "complete" ? labels.completed : status === "error" ? labels.error : undefined;
        const text = (
          <span className="flex min-w-0 flex-col text-start">
            <span
              className={cn(
                "text-body-sm",
                status === "upcoming" ? "text-fg-secondary" : "font-medium text-fg",
                status === "error" && "text-error-text",
              )}
            >
              {step.label}
              {statusText ? <span className="sr-only">{`. ${statusText}`}</span> : null}
            </span>
            {step.description ? <span className="text-caption text-fg-secondary">{step.description}</span> : null}
          </span>
        );
        const indicator = (
          <span
            aria-hidden="true"
            className={cn(
              "box-border inline-flex size-7 shrink-0 items-center justify-center rounded-full text-caption font-semibold [&_svg]:size-3.5",
              INDICATOR[status],
            )}
          >
            {status === "complete" ? <Check /> : status === "error" ? <CircleAlert /> : index + 1}
          </span>
        );
        const content = (
          <>
            {indicator}
            {text}
          </>
        );

        return (
          <li
            key={step.id}
            {...(isCurrent ? { "aria-current": "step" as const } : {})}
            className={cn(
              "relative flex min-w-0 gap-3",
              isVertical ? "items-start pb-6 last:pb-0" : cn("items-start", isLast ? "flex-none" : "flex-1"),
            )}
          >
            {onStepClick && isDone ? (
              <button
                type="button"
                className="flex min-w-0 cursor-pointer items-start gap-3 rounded-sm border-0 bg-transparent p-0 outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page"
                onClick={() => {
                  onStepClick(index);
                }}
              >
                {content}
              </button>
            ) : (
              <span className="flex min-w-0 items-start gap-3">{content}</span>
            )}
            {isLast ? null : isVertical ? (
              <span
                aria-hidden="true"
                className={cn("absolute start-[13.5px] top-8 bottom-1 w-px", isDone ? "bg-primary" : "bg-line")}
              />
            ) : (
              <span
                aria-hidden="true"
                className={cn("mt-3.5 h-px min-w-6 flex-1", isDone ? "bg-primary" : "bg-line")}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
};
