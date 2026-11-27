"use client";

import { Toast } from "@base-ui/react/toast";

/** How long a toast stays; the life bar under it drains over the same time. */
export const TOAST_TIMEOUT_MS = 5000;

/** At most this many toasts are shown; a newer one pushes out the oldest. */
export const TOAST_LIMIT = 4;

export type ToastIntent = "success" | "error" | "warning" | "info";

/** The words of a toast. The design system has no i18n, so the app supplies them. */
export interface ToastLabels {
  /** The bold first line of each kind, e.g. success "Success", error "Unable to complete". */
  titles: Record<ToastIntent, string>;
  /** Accessible name of a toast's dismiss button. */
  dismiss: string;
  /** Accessible name of the region that holds the toasts, e.g. "Notifications". */
  region: string;
}

/** The toasts' words in English, what the provider shows for any the app does not give. */
export const ENGLISH_TOAST_LABELS: ToastLabels = {
  titles: { success: "Success", warning: "Attention", error: "Unable to complete", info: "Update" },
  dismiss: "Dismiss notification",
  region: "Notifications",
};

/**
 * The one toast manager of the app. DesignSystemProvider hands it to Base UI's
 * Toast.Provider, and `useAppToast` queues through it, so a toast can be raised
 * from any component without that component re-rendering as toasts come and go.
 */
export const appToastManager = Toast.createToastManager();

type ToastOptions = Parameters<typeof appToastManager.add>[0];

/**
 * Whether a toaster is listening. Base UI's Toast.Provider subscribes in an effect, and React runs a parent's
 * effects after its children's, so a toast raised in a component's mount effect (a "session expired" notice
 * on load) would reach the manager before anyone listens and be lost. DesignSystemProvider sets this once the
 * toaster has subscribed; until then toasts wait here and are shown as soon as it does.
 */
let isToasterReady = false;
const pendingToasts: ToastOptions[] = [];
/** A page with no provider would otherwise hold its toasts for ever. */
const MAX_PENDING_TOASTS = 20;

/** Shows a toast now, or as soon as the toaster is listening. */
export const showToast = (options: ToastOptions): void => {
  if (isToasterReady) {
    appToastManager.add(options);
    return;
  }
  if (pendingToasts.length < MAX_PENDING_TOASTS) pendingToasts.push(options);
};

/** Called by DesignSystemProvider: true once its toaster has subscribed, false when it unmounts. */
export const setToasterReady = (ready: boolean): void => {
  isToasterReady = ready;
  if (!ready) return;
  for (const options of pendingToasts.splice(0)) appToastManager.add(options);
};
