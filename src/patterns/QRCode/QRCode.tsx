"use client";

import { useMemo } from "react";
import { encode } from "uqr";
import { cn } from "../../utils/cn";
import { qrPath } from "./qr-path";

const ECC = { low: "L", medium: "M", quartile: "Q", high: "H" } as const;

export interface QRCodeProps {
  /** The text or address to encode. Nothing is drawn for an empty value, or for one too long for a code. */
  value: string;
  /**
   * What the code is, in words, since a picture of squares says nothing: "Link to your order". A screen reader reads
   * this as the code's name.
   */
  "aria-label": string;
  /** The width and height in pixels, quiet zone included. Default 160. */
  size?: number | undefined;
  /**
   * How much of the code can be damaged and still read: `low` (7%), `medium` (15%, default), `quartile` (25%) or
   * `high` (30%). A higher level makes a denser code.
   */
  level?: keyof typeof ECC | undefined;
  /** The dark squares. Black by default: scanners read dark on light most reliably, so it does not follow the theme. */
  foreground?: string | undefined;
  /** The light ground, and the quiet zone around the code. White by default, for the same reason. */
  background?: string | undefined;
  /** The blank border around the code, in modules. Scanners need four (the default). */
  quietZone?: number | undefined;
  /** Extra classes for the code's SVG. Merged last. */
  className?: string | undefined;
}

/**
 * A QR code for a link or a short text, drawn as SVG (crisp at any size and in print). It stays black on white
 * whatever the theme, because a code with its colours inverted is not read by every scanner. The code is an image
 * to a screen reader, named by `aria-label`: put the same address in text next to it.
 */
export const QRCode = ({
  value,
  "aria-label": ariaLabel,
  size = 160,
  level = "medium",
  foreground = "#000000",
  background = "#ffffff",
  quietZone = 4,
  className,
}: QRCodeProps) => {
  const drawing = useMemo(() => {
    if (value === "") return null;
    try {
      const { data } = encode(value, { ecc: ECC[level], border: 0 });
      return { path: qrPath(data, quietZone), modules: data.length + quietZone * 2 };
    } catch {
      // Too long to fit in a code: there is nothing true to draw.
      return null;
    }
  }, [value, level, quietZone]);

  if (!drawing) return null;

  return (
    <svg
      role="img"
      aria-label={ariaLabel}
      width={size}
      height={size}
      viewBox={`0 0 ${String(drawing.modules)} ${String(drawing.modules)}`}
      shapeRendering="crispEdges"
      className={cn("inline-block shrink-0", className)}
    >
      <rect width={drawing.modules} height={drawing.modules} fill={background} />
      <path d={drawing.path} fill={foreground} />
    </svg>
  );
};
