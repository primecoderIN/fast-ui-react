"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type Ref } from "react";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { Popover } from "@base-ui/react/popover";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import { SLIDER_THUMB } from "../../components/Slider/Slider";
import type { FieldSize } from "../FormField/field-types";
import { fieldControl, fieldInput } from "../FormField/field-styles";
import { hexToHsv, hsvToHex, parseHex, type Hsv } from "./color-value";

/** The texts of the picker. The design system has no i18n, so the caller supplies them. */
export interface ColorPickerLabels {
  /** Accessible name of the picker and of its panel, e.g. "Choose a colour". */
  choose: string;
  /** Name of the area that sets saturation and brightness, e.g. "Saturation and brightness". */
  area: string;
  /** Reads the area's position for a screen reader, e.g. `(s, v) => `Saturation ${s}%, brightness ${v}%``. */
  areaValue: (saturation: number, brightness: number) => string;
  /** Name of the hue slider, e.g. "Hue". */
  hue: string;
  /** Name of the input for the hex text, e.g. "Hex colour". */
  hex: string;
}

export interface ColorPickerProps {
  /** The colour as hex, "#6d28d9"; an empty string for none. */
  value: string;
  /** Called with the new colour as "#rrggbb" in lower case, as the person picks. */
  onValueChange: (value: string) => void;
  labels: ColorPickerLabels;
  /** Colours offered as one-click choices under the picker, as hex. */
  swatches?: readonly string[] | undefined;
  /** Shown on the button while there is no colour. `labels.choose` if omitted. */
  placeholder?: string | undefined;
  disabled?: boolean | undefined;
  /**
   * Draws the red border. A button cannot carry aria-invalid, so the field is announced as invalid through its
   * message, which `aria-describedby` ties to it.
   */
  invalid?: boolean | undefined;
  size?: FieldSize | undefined;
  id?: string | undefined;
  /** What names the picker when there is no visible label. `labels.choose` if omitted. */
  "aria-label"?: string | undefined;
  /** The id of the element that is the picker's label; the chosen colour is added to the name. */
  "aria-labelledby"?: string | undefined;
  /** The ids of the field's message and hint, read after the name. */
  "aria-describedby"?: string | undefined;
  triggerRef?: Ref<HTMLButtonElement> | undefined;
  /** The picker was left: the panel closed, or focus moved off it while closed. */
  onBlur?: (() => void) | undefined;
}

const KEY_STEP = 1;
const KEY_STEP_LARGE = 10;
const HUE_GRADIENT = "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)";
const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

/**
 * A colour picker: a button showing the colour that opens a panel with an area for saturation (across) and
 * brightness (up), a hue slider, the hex text and, if given, swatches. The value is hex text. The area is one
 * slider for a screen reader, which reads its position through `labels.areaValue`; the arrow keys move it by 1
 * (10 with Shift). The panel is always left to right, like the colours it shows.
 */
export const ColorPicker = ({
  value,
  onValueChange,
  labels,
  swatches,
  placeholder,
  disabled = false,
  invalid = false,
  size = "medium",
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  triggerRef,
  onBlur,
}: ColorPickerProps) => {
  const [open, setOpen] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  const valueId = useId();
  const parsed = parseHex(value);
  const isOpen = open && !disabled;
  const shown = parsed ?? placeholder ?? labels.choose;
  const nameProps = ariaLabelledBy
    ? { "aria-labelledby": `${ariaLabelledBy} ${valueId}` }
    : { "aria-label": `${ariaLabel ?? labels.choose}: ${shown}` };

  return (
    <Popover.Root
      open={isOpen}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) onBlur?.();
      }}
    >
      <Popover.Trigger
        ref={triggerRef}
        {...(id ? { id } : {})}
        disabled={disabled}
        {...nameProps}
        {...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {})}
        className={cn(
          fieldControl({ size }),
          "cursor-pointer justify-start gap-2.5 data-popup-open:border-primary-active",
        )}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        onBlur={() => {
          if (!isOpen) onBlur?.();
        }}
      >
        <span
          aria-hidden="true"
          className="box-border size-5 shrink-0 rounded-sm border border-line-strong bg-subtle"
          style={parsed ? { backgroundColor: parsed } : undefined}
        />
        <span id={valueId} className={cn("min-w-0 flex-1 truncate text-start", !parsed && "text-fg-tertiary")}>
          {parsed ? <bdi dir="ltr">{parsed}</bdi> : shown}
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner className={popup.positioner} align="start" sideOffset={4} collisionPadding={8}>
          <Popover.Popup
            ref={popupRef}
            aria-label={labels.choose}
            // Focus goes to the colour area, where the arrow keys start.
            initialFocus={() => popupRef.current?.querySelector<HTMLElement>("[data-initial-focus]") ?? true}
            className={cn(popup.popup, "w-64 p-3")}
          >
            <ColorPanel value={parsed} labels={labels} swatches={swatches} onChange={onValueChange} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};

interface ColorPanelProps {
  value: string | null;
  labels: ColorPickerLabels;
  swatches: readonly string[] | undefined;
  onChange: (value: string) => void;
}

const ColorPanel = ({ value, labels, swatches, onChange }: ColorPanelProps) => {
  // Hue and saturation are lost in hex when the colour is grey or black, so the panel keeps them while the person
  // drags; a colour that arrives from outside (not the one this state makes) replaces them.
  const [state, setState] = useState<Hsv>(() => (value ? hexToHsv(value) : null) ?? { h: 0, s: 0, v: 100 });
  const view = value && value !== hsvToHex(state) ? (hexToHsv(value) ?? state) : state;
  const [hexDraft, setHexDraft] = useState<string | null>(null);
  const area = useRef<HTMLDivElement>(null);

  const set = (next: Hsv) => {
    setState(next);
    setHexDraft(null);
    onChange(hsvToHex(next));
  };

  const moveTo = (event: PointerEvent<HTMLDivElement>) => {
    const box = area.current?.getBoundingClientRect();
    if (!box || box.width === 0 || box.height === 0) return;
    set({
      h: view.h,
      s: clamp(((event.clientX - box.left) / box.width) * 100, 0, 100),
      v: clamp((1 - (event.clientY - box.top) / box.height) * 100, 0, 100),
    });
  };

  const onAreaKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
    const delta: Partial<Record<string, [number, number]>> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    const change = delta[event.key];
    if (!change) return;
    event.preventDefault();
    set({ h: view.h, s: clamp(view.s + change[0], 0, 100), v: clamp(view.v + change[1], 0, 100) });
  };

  const hex = hsvToHex(view);
  // The text in the input is not a colour (yet): drawn red until it is, and put back when the input is left.
  const hexIsInvalid = hexDraft !== null && parseHex(hexDraft) === null;
  const commitHex = (text: string) => {
    const next = parseHex(text);
    if (next) {
      const hsv = hexToHsv(next);
      if (hsv) set(next === hex ? view : hsv);
    }
    setHexDraft(null);
  };

  // Each swatch once: two that are the same colour written differently ("#FFF", "#ffffff") are one choice.
  const swatchColors = [
    ...new Set((swatches ?? []).map((swatch) => parseHex(swatch)).filter((color): color is string => color !== null)),
  ];

  // Left to right for the page and for Base UI: the hue slider takes its direction from DirectionProvider, not from
  // `dir`, and would run from the right (and ArrowRight lower the hue) on a right-to-left page.
  return (
    <DirectionProvider direction="ltr">
      <div dir="ltr" className="flex flex-col gap-3">
        <div
          ref={area}
          role="slider"
          tabIndex={0}
          data-initial-focus=""
          aria-label={labels.area}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(view.s)}
          aria-valuetext={labels.areaValue(Math.round(view.s), Math.round(view.v))}
          className="relative h-36 w-full cursor-crosshair touch-none rounded-md outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page"
          style={{
            backgroundColor: `hsl(${String(view.h)} 100% 50%)`,
            backgroundImage: "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
          }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            event.currentTarget.focus();
            moveTo(event);
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) moveTo(event);
          }}
          onKeyDown={onAreaKey}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-4 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-white shadow-md ring-1 ring-black/30"
            style={{ left: `${String(view.s)}%`, bottom: `${String(view.v)}%`, backgroundColor: hex }}
          />
        </div>
        <BaseSlider.Root
          value={Math.round(view.h)}
          onValueChange={(next) => {
            set({ ...view, h: next });
          }}
          min={0}
          max={360}
          step={1}
          largeStep={10}
        >
          <BaseSlider.Control className="flex w-full touch-none items-center py-1.5 select-none">
            <BaseSlider.Track className="relative h-2.5 w-full rounded-pill" style={{ backgroundImage: HUE_GRADIENT }}>
              <BaseSlider.Thumb
                aria-label={labels.hue}
                className={cn(SLIDER_THUMB, "cursor-grab data-dragging:cursor-grabbing")}
              />
            </BaseSlider.Track>
          </BaseSlider.Control>
        </BaseSlider.Root>
        <div className={fieldControl({ size: "small" })} data-invalid={hexIsInvalid || undefined}>
          <input
            type="text"
            aria-label={labels.hex}
            aria-invalid={hexIsInvalid || undefined}
            spellCheck={false}
            autoComplete="off"
            className={cn(fieldInput, "font-medium tabular-nums")}
            value={hexDraft ?? hex}
            onChange={(event) => {
              const text = event.target.value;
              setHexDraft(text);
              // A full six digits is a colour already; the short form waits for Enter or leaving the input.
              if (/^#?[0-9a-f]{6}$/i.test(text.trim())) commitHex(text);
            }}
            onKeyDown={(event) => {
              // Enter that ends an input method's composition is not a commit.
              if (event.nativeEvent.isComposing || event.keyCode === 229) return;
              if (event.key === "Enter") {
                event.preventDefault();
                commitHex(hexDraft ?? hex);
              }
            }}
            onBlur={() => {
              commitHex(hexDraft ?? hex);
            }}
          />
        </div>
        {swatchColors.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {swatchColors.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={color}
                aria-pressed={color === hex}
                className="box-border size-6 cursor-pointer rounded-sm border border-line-strong p-0 outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page aria-pressed:ring-2 aria-pressed:ring-primary aria-pressed:ring-offset-2 aria-pressed:ring-offset-surface"
                style={{ backgroundColor: color }}
                onClick={() => {
                  commitHex(color);
                }}
              />
            ))}
          </div>
        ) : null}
      </div>
    </DirectionProvider>
  );
};
