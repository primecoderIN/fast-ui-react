/** Custom window event fired on writes so multiple hooks reading the same key stay in sync in the same tab. */
export const STORAGE_SYNC_EVENT = "fast-ui:storage";

/** Serializes a value for Web Storage using JSON. */
export const serializeStorageValue = (value: unknown): string => JSON.stringify(value);

/** Parses a raw Web Storage string, returning `fallback` when missing or malformed. */
export const deserializeStorageValue = <T>(raw: string | null, fallback: T): T => {
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};
