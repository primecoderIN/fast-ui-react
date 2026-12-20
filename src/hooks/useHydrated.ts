"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * Returns `false` during server rendering and initial hydration, then `true` on the client.
 * Useful for gating browser-only UI without causing React hydration mismatches.
 */
export const useHydrated = (): boolean => useSyncExternalStore(noopSubscribe, getClientSnapshot, getServerSnapshot);
