"use client";

import { useSyncExternalStore } from "react";
import { deserializeStorageValue, serializeStorageValue, STORAGE_SYNC_EVENT } from "./storage-value";

/** Options for `useLocalStorage()` and `useSessionStorage()`. */
export interface UseStorageOptions<T> {
  /** Custom serializer to store values as strings. Defaults to `JSON.stringify`. */
  serialize?: ((value: T) => string) | undefined;
  /** Custom deserializer to parse stored strings. Defaults to `JSON.parse` with fallback to `defaultValue`. */
  deserialize?: ((raw: string) => T) | undefined;
}

type StorageArea = "local" | "session";

interface StorageSyncDetail {
  area: StorageArea;
  key: string;
}

const getStorage = (area: StorageArea): Storage | null => {
  if (typeof window === "undefined") return null;
  try {
    return area === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
};

const readRaw = (area: StorageArea, key: string): string | null => {
  const storage = getStorage(area);
  if (!storage) return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
};

const parseRaw = <T>(raw: string | null, defaultValue: T, customDeserialize?: (raw: string) => T): T => {
  if (raw === null) return defaultValue;
  if (customDeserialize) {
    try {
      return customDeserialize(raw);
    } catch {
      return defaultValue;
    }
  }
  return deserializeStorageValue(raw, defaultValue);
};

const getServerSnapshot = (): string | null => null;

const emitSync = (area: StorageArea, key: string): void => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<StorageSyncDetail>(STORAGE_SYNC_EVENT, { detail: { area, key } }));
};

/** Shared SSR- and hydration-safe Web Storage hook powered by `useSyncExternalStore`. */
export const useWebStorage = <T>(
  area: StorageArea,
  key: string,
  defaultValue: T,
  options?: UseStorageOptions<T>,
): readonly [T, (next: T | ((previous: T) => T)) => void, () => void] => {
  const serialize = options?.serialize ?? serializeStorageValue;
  const deserialize = options?.deserialize;

  const subscribe = (onStoreChange: () => void): (() => void) => {
    if (typeof window === "undefined") return () => {};
    const storage = getStorage(area);

    const onNativeStorage = (event: StorageEvent): void => {
      if (event.storageArea === storage && (event.key === null || event.key === key)) {
        onStoreChange();
      }
    };

    const onSameTab = (event: Event): void => {
      const detail = (event as CustomEvent<StorageSyncDetail>).detail;
      if (detail && detail.area === area && detail.key === key) {
        onStoreChange();
      }
    };

    window.addEventListener("storage", onNativeStorage);
    window.addEventListener(STORAGE_SYNC_EVENT, onSameTab);
    return () => {
      window.removeEventListener("storage", onNativeStorage);
      window.removeEventListener(STORAGE_SYNC_EVENT, onSameTab);
    };
  };

  const getSnapshot = (): string | null => readRaw(area, key);

  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const value = parseRaw(raw, defaultValue, deserialize);

  const setValue = (next: T | ((previous: T) => T)): void => {
    const current = parseRaw(readRaw(area, key), defaultValue, deserialize);
    const resolved = typeof next === "function" ? (next as (previous: T) => T)(current) : next;
    const storage = getStorage(area);
    if (!storage) return;
    try {
      storage.setItem(key, serialize(resolved));
      emitSync(area, key);
    } catch {
      // Ignore quota or private-browsing storage write errors.
    }
  };

  const removeValue = (): void => {
    const storage = getStorage(area);
    if (!storage) return;
    try {
      storage.removeItem(key);
      emitSync(area, key);
    } catch {
      // Ignore restricted storage errors.
    }
  };

  return [value, setValue, removeValue] as const;
};
