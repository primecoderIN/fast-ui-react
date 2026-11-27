"use client";

import { CircleAlert } from "lucide-react";
import { cn } from "../../utils/cn";
import { Button } from "../Button/Button";

export interface InlineErrorProps {
  message: string;
  /** With `onRetry`, adds a retry button after the message. */
  retryLabel?: string | undefined;
  onRetry?: (() => void) | undefined;
  className?: string | undefined;
}

/** A failure that belongs to a part of a page, in one line: icon, message, optional retry. */
export const InlineError = ({ message, retryLabel, onRetry, className }: InlineErrorProps) => (
  <div role="alert" className={cn("flex flex-wrap items-center gap-2 text-error-text", className)}>
    <CircleAlert aria-hidden="true" className="size-4 shrink-0 text-error-solid" />
    <span>{message}</span>
    {onRetry && retryLabel ? (
      <Button variant="tertiary" size="small" onClick={onRetry}>
        {retryLabel}
      </Button>
    ) : null}
  </div>
);
