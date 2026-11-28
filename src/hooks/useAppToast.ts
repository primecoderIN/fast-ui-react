"use client";

import { showToast, TOAST_TIMEOUT_MS, type ToastIntent } from "../components/Toast/toast-manager";

export interface ToastOptions {
  /** Showing a toast with the same id replaces the visible one instead of stacking. */
  id?: string | undefined;
  /**
   * Colour palette for the toast's border, icon tile and life bar. `"intent"` (default) uses the fixed
   * semantic colours (green for success, red for error, amber for warning, teal for info); `"brand"` uses
   * the active theme's primary colour tokens so the toast follows runtime tenant branding.
   */
  tone?: "intent" | "brand" | undefined;
}

export interface AppToast {
  success: (message: string, options?: ToastOptions) => void;
  error: (message: string, options?: ToastOptions) => void;
  warning: (message: string, options?: ToastOptions) => void;
  info: (message: string, options?: ToastOptions) => void;
}

const show = (type: ToastIntent, message: string, options?: ToastOptions): void => {
  // The toaster writes the kind's title ("Success", "Unable to complete"); the message is the description.
  showToast({
    description: message,
    type,
    timeout: TOAST_TIMEOUT_MS,
    // A failure is announced at once; the rest wait for a pause in speech.
    priority: type === "error" ? "high" : "low",
    ...(options?.id ? { id: options.id } : {}),
    ...(options?.tone === "brand" ? { data: { tone: "brand" } } : {}),
  });
};

const appToast: AppToast = {
  success: (message, options) => {
    show("success", message, options);
  },
  error: (message, options) => {
    show("error", message, options);
  },
  warning: (message, options) => {
    show("warning", message, options);
  },
  info: (message, options) => {
    show("info", message, options);
  },
};

/** Raises toasts through the app-wide toaster hosted by DesignSystemProvider. The object is stable. */
export const useAppToast = (): AppToast => appToast;
