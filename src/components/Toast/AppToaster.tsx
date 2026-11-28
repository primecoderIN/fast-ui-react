"use client";

import type { ReactNode } from "react";
import { Toast } from "@base-ui/react/toast";
import { useDirection } from "@base-ui/react/direction-provider";
import { Bell, Check, Shield, X } from "lucide-react";
import { cn } from "../../utils/cn";
import type { ToastIntent, ToastLabels } from "./toast-manager";

const isIntent = (type: string | undefined): type is ToastIntent =>
  type === "success" || type === "error" || type === "warning" || type === "info";

/** Figma's notification glyphs: a check, a shield for attention, a cross, a bell for an update. */
const ICONS: Record<ToastIntent, ReactNode> = {
  success: <Check aria-hidden="true" />,
  warning: <Shield aria-hidden="true" />,
  error: <X aria-hidden="true" />,
  info: <Bell aria-hidden="true" />,
};

/** Each kind's border, icon tile and life bar. */
const TONES: Record<ToastIntent, { border: string; tile: string; bar: string }> = {
  success: { border: "border-success-border", tile: "bg-success-wash text-success-text", bar: "bg-success-solid" },
  warning: { border: "border-warning-border", tile: "bg-warning-wash text-warning-text", bar: "bg-warning-solid" },
  error: { border: "border-error-border", tile: "bg-error-wash text-destructive", bar: "bg-error-solid" },
  info: { border: "border-info-border", tile: "bg-info-tint text-info-text", bar: "bg-info-solid" },
};

/** Brand palette: follows the active theme's primary colour tokens (`--fast-primary*`) at runtime. */
const BRAND_TONE = {
  border: "border-primary/40",
  tile: "bg-primary-light text-primary-text",
  bar: "bg-primary",
} as const;

/**
 * Top end of the page, below the top bar. The toasts are a plain column: the
 * newest at the bottom, the oldest leaving first.
 */
const VIEWPORT =
  "fixed inset-e-5 top-21 z-1300 m-0 box-border flex w-[min(360px,calc(100vw-28px))] flex-col gap-2.5 p-0 outline-none";

/** Figma's `.notification`: a white card on the kind's border, sliding in from the end edge. */
const ROOT = [
  "group/toast relative box-border flex min-h-18.5 items-start gap-2.75 overflow-hidden rounded-lg border bg-surface py-3.25 ps-3.25 pe-9.5 text-fg shadow-lg",
  "transition-[opacity,translate,scale] duration-250 ease-standard",
  "data-starting-style:translate-x-4.5 data-starting-style:scale-98 data-starting-style:opacity-0",
  "data-ending-style:translate-x-4.5 data-ending-style:opacity-0",
  "rtl:data-starting-style:-translate-x-4.5 rtl:data-ending-style:-translate-x-4.5",
  "data-limited:opacity-0",
].join(" ");

/** A toast is swiped away down or towards the edge it sits at: the right, or the left in right to left. */
const SWIPE_LTR: ("down" | "right")[] = ["down", "right"];
const SWIPE_RTL: ("down" | "left")[] = ["down", "left"];

const ToastList = ({ labels }: { labels: ToastLabels }) => {
  const { toasts } = Toast.useToastManager();
  const direction = useDirection();

  return toasts.map((toast) => {
    const intent = isIntent(toast.type) ? toast.type : "info";
    const isBrand = (toast.data as { tone?: unknown } | undefined)?.tone === "brand";
    const tone = isBrand ? BRAND_TONE : TONES[intent];

    return (
      <Toast.Root
        key={toast.id}
        toast={toast}
        swipeDirection={direction === "rtl" ? SWIPE_RTL : SWIPE_LTR}
        className={cn(ROOT, tone.border)}
      >
        <span
          className={cn(
            "inline-flex size-8.5 shrink-0 items-center justify-center rounded-[9px] [&_svg]:size-4.25 [&_svg]:stroke-2",
            tone.tile,
          )}
        >
          {ICONS[intent]}
        </span>
        <div className="flex min-w-0 flex-col gap-1 pt-px">
          <Toast.Title className="m-0 text-body-sm font-semibold text-fg">{labels.titles[intent]}</Toast.Title>
          <Toast.Description className="m-0 text-caption leading-[1.45] font-normal text-fg-secondary" />
        </div>
        <Toast.Close
          aria-label={labels.dismiss}
          className="absolute inset-e-2.25 top-2.5 inline-flex size-6.25 items-center justify-center rounded-[7px] border-0 bg-transparent p-0 text-fg-tertiary transition-colors duration-150 ease-standard hover:bg-subtle hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none [&_svg]:size-3.25"
        >
          <X aria-hidden="true" />
        </Toast.Close>
        {/* Drains over the toast's life; it stops while the pointer or focus is on the stack, as the timer does. A toast
            raised again with the same id restarts its timer and bumps `updateKey`, so the bar starts again too. */}
        <i
          key={toast.updateKey}
          aria-hidden="true"
          className={cn(
            "absolute inset-x-0 bottom-0 h-0.75 origin-left animate-toast-life group-data-expanded/toast:[animation-play-state:paused] rtl:origin-right",
            tone.bar,
          )}
        />
      </Toast.Root>
    );
  });
};

/**
 * The stack of toasts. Rendered once, by DesignSystemProvider; raise a toast
 * with `useAppToast`. F6 jumps into the stack for keyboard users.
 */
export const AppToaster = ({ labels }: { labels: ToastLabels }) => (
  <Toast.Portal>
    <Toast.Viewport aria-label={labels.region} className={VIEWPORT}>
      <ToastList labels={labels} />
    </Toast.Viewport>
  </Toast.Portal>
);
