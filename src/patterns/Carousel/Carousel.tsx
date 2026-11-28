"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../utils/cn";
import { Button } from "../../components/Button/Button";

/** The texts of the carousel. The design system has no i18n, so the caller supplies them. */
export interface CarouselLabels {
  /** Accessible name of the button that goes back, e.g. "Previous slide". */
  previous: string;
  /** Accessible name of the button that goes on, e.g. "Next slide". */
  next: string;
  /** Names a slide for a screen reader: `(n, total) => `${n} of ${total}``. */
  slide: (index: number, total: number) => string;
  /** Names the dot that goes to a slide: `(n) => `Go to slide ${n}``. */
  goToSlide: (index: number) => string;
}

export interface CarouselProps {
  /** The slides: one child each. */
  children: ReactNode;
  labels: CarouselLabels;
  /** Accessible name of the carousel, e.g. "Featured products". */
  "aria-label": string;
  /** How many slides show at once. Default 1. */
  slidesPerView?: 1 | 2 | 3 | undefined;
  /** Hide the dots under the slides. Default shows them. */
  hideIndicators?: boolean | undefined;
  /** Called with the index of the first slide in view, as the carousel moves. */
  onIndexChange?: ((index: number) => void) | undefined;
  className?: string | undefined;
}

const BASIS = { 1: "basis-full", 2: "basis-1/2", 3: "basis-1/3" } as const;

/**
 * Slides in a row that scroll sideways and snap into place: swipe or scroll on a touch screen, the buttons and dots
 * elsewhere. It is a native scroll area, so it needs no script to move and works with the arrow keys once focused.
 * Every slide is in the page for a screen reader. Nothing moves by itself: there is no autoplay. The slides run
 * the way the page reads.
 */
export const Carousel = ({
  children,
  labels,
  "aria-label": ariaLabel,
  slidesPerView = 1,
  hideIndicators = false,
  onIndexChange,
  className,
}: CarouselProps) => {
  const slides = Children.toArray(children);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const frame = useRef(0);
  const last = Math.max(0, slides.length - slidesPerView);

  /** The slide whose start edge is nearest the track's start edge: the first one in view. */
  const nearest = (): number => {
    const element = track.current;
    if (!element) return 0;
    const isRtl = getComputedStyle(element).direction === "rtl";
    const box = element.getBoundingClientRect();
    let best = 0;
    let distance = Infinity;
    [...element.children].forEach((child, at) => {
      const rect = child.getBoundingClientRect();
      const gap = Math.abs(isRtl ? rect.right - box.right : rect.left - box.left);
      if (gap < distance) {
        distance = gap;
        best = at;
      }
    });
    return Math.min(best, last);
  };

  useEffect(() => {
    onIndexChange?.(index);
    // Only a change of the index is news; the handler is the caller's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
    },
    [],
  );

  const goTo = (to: number) => {
    const target = track.current?.children[Math.min(Math.max(to, 0), last)];
    if (!(target instanceof HTMLElement)) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", inline: "start", block: "nearest" });
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <div className="relative">
        <div
          ref={track}
          // Scrollable, so it takes the keyboard focus: the arrow keys scroll it when no slide has anything to focus.
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scrollable carousel track must be keyboard-focusable
          tabIndex={0}
          className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain rounded-md outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page [&::-webkit-scrollbar]:hidden"
          onScroll={() => {
            cancelAnimationFrame(frame.current);
            frame.current = requestAnimationFrame(() => {
              setIndex(nearest());
            });
          }}
        >
          {slides.map((slide, at) => (
            <div
              // oxlint-disable-next-line react/no-array-index-key -- slides are arbitrary ReactNode items without intrinsic ids
              key={at}
              role="group"
              aria-roledescription="slide"
              aria-label={labels.slide(at + 1, slides.length)}
              className={cn("min-w-0 shrink-0 snap-start", BASIS[slidesPerView])}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>
      {slides.length > slidesPerView ? (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="subtle"
            size="small"
            aria-label={labels.previous}
            // At an end the button looks disabled but keeps the focus, which would otherwise drop to the page.
            disabledFocusable={index <= 0}
            icon={<ChevronLeft className="rtl:rotate-180" />}
            onClick={() => {
              goTo(index - 1);
            }}
          />
          {hideIndicators ? null : (
            // Each dot is a 24px button (the least target size of WCAG 2.5.8) with the 8px dot drawn in its middle:
            // the dots look as before, a little further apart.
            <div className="flex items-center">
              {Array.from({ length: last + 1 }, (_, at) => (
                <button
                  key={at}
                  type="button"
                  aria-label={labels.goToSlide(at + 1)}
                  aria-current={at === index ? "true" : undefined}
                  className="group/dot inline-flex size-6 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  onClick={() => {
                    goTo(at);
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-line-strong transition-colors group-aria-current/dot:bg-primary"
                  />
                </button>
              ))}
            </div>
          )}
          <Button
            variant="subtle"
            size="small"
            aria-label={labels.next}
            disabledFocusable={index >= last}
            icon={<ChevronRight className="rtl:rotate-180" />}
            onClick={() => {
              goTo(index + 1);
            }}
          />
        </div>
      ) : null}
    </div>
  );
};
