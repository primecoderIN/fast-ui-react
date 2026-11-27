"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Popover } from "@base-ui/react/popover";
import { X } from "lucide-react";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import { Button } from "../../components/Button/Button";

export interface TourStep {
  id: string;
  /** What the step points at: a CSS selector (`"#new-order"`) or a function that finds the element. */
  target: string | (() => HTMLElement | null);
  title: string;
  content: ReactNode;
}

/** The texts of the tour. The design system has no i18n, so the caller supplies them. */
export interface TourLabels {
  next: string;
  previous: string;
  /** The last step's button, e.g. "Done". */
  finish: string;
  /** Accessible name of the button that ends the tour, e.g. "Close tour". */
  close: string;
  /** Says where the person is: `(step, total) => `Step ${step} of ${total}``. */
  progress: (step: number, total: number) => string;
}

export interface TourProps {
  steps: readonly TourStep[];
  open: boolean;
  /** Called with `false` when the tour ends: the close button, the last step's button, or Escape. */
  onOpenChange: (open: boolean) => void;
  /** The index of the step on show. */
  step: number;
  /** Called with the index of the step the buttons go to. */
  onStepChange: (step: number) => void;
  labels: TourLabels;
}

/**
 * A guided walk through the page: one step at a time points at a part of it with a ring and a card, and the card's
 * buttons go back and on. The page is dimmed around the ring but not blocked, and Escape ends the tour. The app
 * decides when to show it (a first visit) and remembers that it has. A step whose target is not on the page is
 * not shown, so a tour should only open once its targets are there.
 */
export const Tour = ({ steps, open, onOpenChange, step, onStepChange, labels }: TourProps) => {
  const current = steps[step];
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [box, setBox] = useState<DOMRect | null>(null);
  const next = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open || !current) {
      setAnchor(null);
      setBox(null);
      return;
    }
    const element = typeof current.target === "string" ? document.querySelector<HTMLElement>(current.target) : current.target();
    setAnchor(element);
    if (!element) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({ block: "center", inline: "nearest", behavior: reduce ? "auto" : "smooth" });
    const update = () => {
      setBox(element.getBoundingClientRect());
    };
    update();
    // The ring follows the target as the page scrolls, resizes or reflows.
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      observer.disconnect();
    };
  }, [open, current]);

  if (!open || !current || !anchor) return null;
  const isFirst = step === 0;
  const isLast = step === steps.length - 1;

  return (
    <>
      {box ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-1100 rounded-md transition-[top,left,width,height] duration-200 ease-standard motion-reduce:transition-none"
          style={{
            top: box.top - 4,
            left: box.left - 4,
            width: box.width + 8,
            height: box.height + 8,
            // The ring, and a dimming that covers the rest of the page.
            boxShadow: "0 0 0 2px var(--fast-primary), 0 0 0 9999px var(--fast-scrim)",
          }}
        />
      ) : null}
      <Popover.Root
        open
        onOpenChange={(value, details) => {
          // Only Escape ends the tour: a click elsewhere on the page is the person trying the feature shown.
          if (!value && details.reason === "escape-key") onOpenChange(false);
        }}
      >
        <Popover.Portal>
          <Popover.Positioner anchor={anchor} side="bottom" align="center" sideOffset={14} collisionPadding={12} className={popup.positioner}>
            <Popover.Popup initialFocus={next} className={cn(popup.popup, "flex w-80 max-w-(--available-width) flex-col gap-3 p-4")}>
              <div className="flex items-start justify-between gap-3">
                <Popover.Title className="m-0 text-body font-semibold text-fg">{current.title}</Popover.Title>
                <Button variant="subtle" size="small" aria-label={labels.close} icon={<X />} className="-me-1.5 -mt-1" onClick={() => { onOpenChange(false); }} />
              </div>
              <div className="text-body-sm text-fg-body">{current.content}</div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-caption text-fg-secondary">{labels.progress(step + 1, steps.length)}</span>
                <div className="flex items-center gap-2">
                  {isFirst ? null : (
                    <Button variant="secondary" size="small" onClick={() => { onStepChange(step - 1); }}>
                      {labels.previous}
                    </Button>
                  )}
                  <Button
                    ref={next}
                    variant="primary"
                    size="small"
                    className="shadow-none"
                    onClick={() => {
                      if (isLast) onOpenChange(false);
                      else onStepChange(step + 1);
                    }}
                  >
                    {isLast ? labels.finish : labels.next}
                  </Button>
                </div>
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </>
  );
};
