"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cva } from "class-variance-authority";
import { ImageOff } from "lucide-react";
import { cn } from "../../utils/cn";

export type ImageFit = "cover" | "contain" | "fill" | "none" | "scale-down";
export type ImageRadius = "none" | "sm" | "md" | "lg" | "pill";

const frameVariants = cva("relative inline-flex overflow-hidden bg-subtle align-middle", {
  variants: {
    radius: {
      none: "rounded-none",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      pill: "rounded-pill",
    },
  },
  defaultVariants: { radius: "md" },
});

const fitVariants = cva("size-full transition-opacity duration-150 ease-standard motion-reduce:transition-none", {
  variants: {
    fit: {
      cover: "object-cover",
      contain: "object-contain",
      fill: "object-fill",
      none: "object-none",
      "scale-down": "object-scale-down",
    },
  },
  defaultVariants: { fit: "cover" },
});

export interface ImageProps {
  /** Image URL. When empty or when loading fails, the fallback is shown instead. */
  src?: string | undefined;
  /** Accessible description of the image; pass `""` for a decorative image. */
  alt: string;
  /** Content shown while the image loads or if it cannot load (e.g. initials or an icon). Defaults to a subtle icon. */
  fallback?: ReactNode | undefined;
  /** Optional width/height ratio (e.g. `16 / 9`, `1`). When set, the box keeps that ratio and fills its width. */
  ratio?: number | undefined;
  /** How the image fills its box (`object-fit`). Defaults to `"cover"`. */
  fit?: ImageFit | undefined;
  /** Corner radius token. Defaults to `"md"`. */
  radius?: ImageRadius | undefined;
  /** Browser loading hint (`"lazy"` or `"eager"`). */
  loading?: "lazy" | "eager" | undefined;
  /** Intrinsic width passed to `<img>`. */
  width?: number | string | undefined;
  /** Intrinsic height passed to `<img>`. */
  height?: number | string | undefined;
  /** Called once the image finishes loading. */
  onLoad?: (() => void) | undefined;
  /** Called if the image fails to load. */
  onError?: (() => void) | undefined;
  /** Classes for the outer frame, e.g. width and height. */
  className?: string | undefined;
  /** Extra classes for the `<img>` element itself. */
  imgClassName?: string | undefined;
}

/**
 * Displays an image with a fallback while it loads or if it fails, and an optional aspect ratio. Never shows a broken
 * image icon when `src` is missing or errors.
 */
export const Image = ({
  src,
  alt,
  fallback,
  ratio,
  fit = "cover",
  radius = "md",
  loading,
  width,
  height,
  onLoad,
  onError,
  className,
  imgClassName,
}: ImageProps) => {
  const hasSrc = Boolean(src?.trim());
  const [prevSrc, setPrevSrc] = useState(src);
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(hasSrc ? "loading" : "error");
  const imgRef = useRef<HTMLImageElement>(null);

  if (src !== prevSrc) {
    setPrevSrc(src);
    setStatus(hasSrc ? "loading" : "error");
  }

  // Catch images that finished loading from cache before React attached `onLoad`.
  useEffect(() => {
    const img = imgRef.current;
    if (!hasSrc || !img || !img.complete) return;
    setStatus(img.naturalWidth > 0 ? "loaded" : "error");
  }, [hasSrc, src]);

  const safeRatio = ratio !== undefined && Number.isFinite(ratio) && ratio > 0 ? ratio : undefined;
  const showFallback = !hasSrc || status !== "loaded";
  const showImage = hasSrc && status !== "error";

  return (
    <span
      data-status={status}
      className={cn(frameVariants({ radius }), safeRatio !== undefined && "block w-full", className)}
      style={safeRatio !== undefined ? { aspectRatio: String(safeRatio) } : undefined}
    >
      {showFallback ? (
        <span
          role={status === "error" && alt ? "img" : undefined}
          aria-label={status === "error" && alt ? alt : undefined}
          aria-hidden={status === "error" && alt ? undefined : "true"}
          className="absolute inset-0 flex items-center justify-center text-fg-tertiary [&_svg]:size-6"
        >
          {fallback ?? <ImageOff />}
        </span>
      ) : null}
      {showImage ? (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={loading}
          width={width}
          height={height}
          onLoad={() => {
            setStatus("loaded");
            onLoad?.();
          }}
          onError={() => {
            setStatus("error");
            onError?.();
          }}
          className={cn(fitVariants({ fit }), status === "loaded" ? "opacity-100" : "opacity-0", imgClassName)}
        />
      ) : null}
    </span>
  );
};
