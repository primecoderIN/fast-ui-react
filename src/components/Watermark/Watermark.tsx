"use client";

import { useId, type ReactNode } from "react";
import { cn } from "../../utils/cn";

export interface WatermarkProps {
  /** Primary watermark text tiled diagonally across the container. */
  text: string;
  /** Optional second line rendered below `text` inside each tile (e.g. a timestamp or user id). */
  subtext?: string | undefined;
  /** Rotation angle in degrees. Default `-22`. */
  rotate?: number | undefined;
  /** Opacity of the SVG watermark layer (`0`–`1`). Default `0.1`. */
  opacity?: number | undefined;
  /** Spacing between repeated tiles in pixels. Default `140`. */
  gap?: number | undefined;
  /** Font size of the primary watermark line in pixels. Default `14`. */
  fontSize?: number | undefined;
  /** Extra classes on the outer container, merged last. */
  className?: string | undefined;
  /** Confidential content wrapped by the watermark overlay. */
  children: ReactNode;
}

/**
 * SSR-safe, CSP-friendly tiled SVG diagonal watermark overlay wrapping confidential content
 * (`pointer-events-none`, `aria-hidden="true"`, zero inline scripts or `data:` URLs).
 */
export const Watermark = ({
  text,
  subtext,
  rotate = -22,
  opacity = 0.1,
  gap = 140,
  fontSize = 14,
  className,
  children,
}: WatermarkProps) => {
  const patternId = useId();
  const tileWidth = Math.max(120, gap + text.length * (fontSize * 0.6));
  const tileHeight = Math.max(80, gap);

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {children}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full text-fg select-none"
        style={{ opacity }}
      >
        <defs>
          <pattern
            id={patternId}
            patternUnits="userSpaceOnUse"
            width={tileWidth}
            height={tileHeight}
            patternTransform={`rotate(${String(rotate)})`}
          >
            <text
              x={16}
              y={fontSize + 16}
              fill="currentColor"
              fontSize={fontSize}
              fontWeight={600}
              fontFamily="var(--fast-font-family)"
            >
              {text}
            </text>
            {subtext ? (
              <text
                x={16}
                y={fontSize * 2 + 22}
                fill="currentColor"
                fontSize={Math.max(10, fontSize - 2)}
                fontFamily="var(--fast-font-family)"
              >
                {subtext}
              </text>
            ) : null}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
};
