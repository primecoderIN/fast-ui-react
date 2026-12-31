"use client";

import { useState, type KeyboardEvent } from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { ChevronLeft, ChevronRight, RotateCcw, RotateCw, X, ZoomIn, ZoomOut } from "lucide-react";
import { useControllableState } from "../../hooks/useControllableState";
import { useTheme } from "../../hooks/useTheme";
import { cn } from "../../utils/cn";

/** An image entry displayed inside `ImageLightbox`. */
export interface LightboxImage {
  /** Full-size image source URL. */
  src: string;
  /** Accessible image description. */
  alt: string;
  /** Optional caption shown beside the slide counter in the toolbar. */
  caption?: string | undefined;
  /** Optional smaller thumbnail image URL; falls back to `src`. */
  thumbnail?: string | undefined;
}

/** Accessible texts for the lightbox dialog and toolbar controls. */
export interface ImageLightboxLabels {
  /** Accessible title of the lightbox modal dialog. */
  dialog: string;
  /** Accessible name of the close button. */
  close: string;
  /** Accessible name of the previous-image button. */
  previous: string;
  /** Accessible name of the next-image button. */
  next: string;
  /** Accessible name of the zoom-in button. */
  zoomIn: string;
  /** Accessible name of the zoom-out button. */
  zoomOut: string;
  /** Accessible name of the counter-clockwise rotation button. */
  rotateLeft: string;
  /** Accessible name of the clockwise rotation button. */
  rotateRight: string;
}

/** Ready-made English labels for `ImageLightbox`. Pass a translated `labels` object for other languages. */
export const ENGLISH_LIGHTBOX_LABELS: ImageLightboxLabels = {
  dialog: "Image gallery",
  close: "Close gallery",
  previous: "Previous image",
  next: "Next image",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  rotateLeft: "Rotate counter-clockwise",
  rotateRight: "Rotate clockwise",
};

export interface ImageLightboxProps {
  /** Whether the gallery overlay is open. Controlled: update from `onOpenChange`. */
  open: boolean;
  /** Called with the next open state (Escape, backdrop click, or Close button). */
  onOpenChange: (open: boolean) => void;
  /** Ordered images in the gallery. */
  images: readonly LightboxImage[];
  /** Controlled active slide index. */
  activeIndex?: number | undefined;
  /** Initial slide index when uncontrolled. Default `0`. */
  defaultActiveIndex?: number | undefined;
  /** Called with the next slide index when navigating. */
  onActiveIndexChange?: ((index: number) => void) | undefined;
  /** Displays the thumbnail navigation strip when more than one image is present. Default `true`. */
  showThumbnails?: boolean | undefined;
  /** Wraps navigation past the first or last slide when `true`. Default `true`. */
  loop?: boolean | undefined;
  /** Accessible labels for the dialog and toolbar buttons. Defaults to `ENGLISH_LIGHTBOX_LABELS`. */
  labels?: ImageLightboxLabels | undefined;
  /** Extra classes on the modal stage container, merged last. */
  className?: string | undefined;
}

const TOOLBAR_BUTTON =
  "inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none";

/**
 * Full-screen accessible modal image gallery built on Base UI `Dialog`, with zoom (`0.5×`–`3×`), 90° rotation,
 * previous/next navigation, optional thumbnail strip, scroll lock, and RTL-aware keyboard shortcuts.
 */
export const ImageLightbox = ({
  open,
  onOpenChange,
  images,
  activeIndex,
  defaultActiveIndex = 0,
  onActiveIndexChange,
  showThumbnails = true,
  loop = true,
  labels = ENGLISH_LIGHTBOX_LABELS,
  className,
}: ImageLightboxProps) => {
  const { direction } = useTheme();
  const [currentIndex, setCurrentIndex] = useControllableState({
    value: activeIndex,
    defaultValue: defaultActiveIndex,
    onValueChange: onActiveIndexChange,
  });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  const clampedIndex =
    images.length === 0
      ? 0
      : Math.max(0, Math.min(images.length - 1, Math.trunc(Number.isFinite(currentIndex) ? currentIndex : 0)));
  const activeImage = images[clampedIndex] ?? null;
  const canPrev = loop || clampedIndex > 0;
  const canNext = loop || clampedIndex < images.length - 1;

  const resetTransform = () => {
    setZoom(1);
    setRotation(0);
  };

  const goTo = (index: number) => {
    if (images.length === 0) return;
    setCurrentIndex(Math.max(0, Math.min(images.length - 1, index)));
    resetTransform();
  };

  const step = (delta: -1 | 1) => {
    if (images.length <= 1) return;
    const next = loop
      ? (clampedIndex + delta + images.length) % images.length
      : Math.max(0, Math.min(images.length - 1, clampedIndex + delta));
    goTo(next);
  };

  const adjustZoom = (delta: number) => {
    setZoom((previous) => Math.round(Math.min(3, Math.max(0.5, previous + delta)) * 100) / 100);
  };

  const rotateBy = (delta: number) => {
    setRotation((previous) => (previous + delta) % 360);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) resetTransform();
    onOpenChange(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const forward: -1 | 1 = direction === "rtl" ? -1 : 1;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(forward === 1 ? -1 : 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(forward);
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      adjustZoom(0.25);
    } else if (event.key === "-") {
      event.preventDefault();
      adjustZoom(-0.25);
    } else if (event.key === "0") {
      event.preventDefault();
      resetTransform();
    }
  };

  return (
    <BaseDialog.Root open={open && activeImage !== null} onOpenChange={handleOpenChange}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-1150 bg-overlay/90 backdrop-blur-xs transition-opacity duration-200 ease-standard data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <BaseDialog.Viewport className="fixed inset-0 z-1150">
          {activeImage ? (
            <BaseDialog.Popup
              onKeyDown={handleKeyDown}
              className={cn("fixed inset-0 flex flex-col bg-overlay/90 p-4 text-white outline-none", className)}
            >
              <BaseDialog.Title className="sr-only">{labels.dialog}</BaseDialog.Title>

              <div className="flex items-center justify-between gap-2 pb-3">
                <span className="text-caption font-medium tabular-nums">
                  {clampedIndex + 1} / {images.length}
                  {activeImage.caption ? <span className="ms-2 text-white/80">{activeImage.caption}</span> : null}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={labels.zoomOut}
                    onClick={() => {
                      adjustZoom(-0.25);
                    }}
                    className={TOOLBAR_BUTTON}
                  >
                    <ZoomOut aria-hidden="true" className="size-4" />
                  </button>
                  <span className="min-w-12 text-center text-caption tabular-nums">{Math.round(zoom * 100)}%</span>
                  <button
                    type="button"
                    aria-label={labels.zoomIn}
                    onClick={() => {
                      adjustZoom(0.25);
                    }}
                    className={TOOLBAR_BUTTON}
                  >
                    <ZoomIn aria-hidden="true" className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={labels.rotateLeft}
                    onClick={() => {
                      rotateBy(-90);
                    }}
                    className={TOOLBAR_BUTTON}
                  >
                    <RotateCcw aria-hidden="true" className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={labels.rotateRight}
                    onClick={() => {
                      rotateBy(90);
                    }}
                    className={TOOLBAR_BUTTON}
                  >
                    <RotateCw aria-hidden="true" className="size-4" />
                  </button>
                  <BaseDialog.Close
                    render={
                      <button type="button" aria-label={labels.close} className={cn(TOOLBAR_BUTTON, "ms-2")}>
                        <X aria-hidden="true" className="size-4" />
                      </button>
                    }
                  />
                </div>
              </div>

              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
                {images.length > 1 ? (
                  <button
                    type="button"
                    disabled={!canPrev}
                    aria-label={labels.previous}
                    onClick={() => {
                      step(-1);
                    }}
                    className="absolute inset-s-2 z-2 inline-flex size-10 cursor-pointer items-center justify-center rounded-pill border border-white/15 bg-black/50 text-white hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronLeft aria-hidden="true" className="size-5 rtl:rotate-180" />
                  </button>
                ) : null}

                <img
                  src={activeImage.src}
                  alt={activeImage.alt}
                  style={{ transform: `scale(${String(zoom)}) rotate(${String(rotation)}deg)` }}
                  className="max-h-full max-w-full rounded-md object-contain shadow-modal transition-transform duration-200 ease-standard select-none motion-reduce:transition-none"
                />

                {images.length > 1 ? (
                  <button
                    type="button"
                    disabled={!canNext}
                    aria-label={labels.next}
                    onClick={() => {
                      step(1);
                    }}
                    className="absolute inset-e-2 z-2 inline-flex size-10 cursor-pointer items-center justify-center rounded-pill border border-white/15 bg-black/50 text-white hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronRight aria-hidden="true" className="size-5 rtl:rotate-180" />
                  </button>
                ) : null}
              </div>

              {showThumbnails && images.length > 1 ? (
                <div className="mt-3 flex justify-center gap-2 overflow-x-auto pb-1">
                  {images.map((thumb, index) => (
                    <button
                      key={`${thumb.src}-${String(index)}`}
                      type="button"
                      aria-label={thumb.alt}
                      aria-current={clampedIndex === index ? "true" : undefined}
                      onClick={() => {
                        goTo(index);
                      }}
                      className={cn(
                        "size-14 shrink-0 cursor-pointer overflow-hidden rounded-sm border-2 transition-opacity focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none",
                        clampedIndex === index
                          ? "border-primary opacity-100"
                          : "border-transparent opacity-60 hover:opacity-90",
                      )}
                    >
                      <img src={thumb.thumbnail ?? thumb.src} alt={thumb.alt} className="size-full object-cover" />
                    </button>
                  ))}
                </div>
              ) : null}
            </BaseDialog.Popup>
          ) : null}
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
};
