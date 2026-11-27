import type { FileUploadRejection } from "./FileUpload";
import { matchesAccept } from "./file-size";

/** What decides whether a file is added: FileUpload's props of the same names. */
export interface FileLimits {
  /** The kinds of file taken, as the file input writes them: `"image/*,.pdf"`. Anything if omitted. */
  accept?: string | undefined;
  /** Whether the list takes several files. Otherwise it holds one, and a new file replaces it. */
  multiple: boolean;
  /** The largest a file may be, in bytes. */
  maxSize?: number | undefined;
  /** The most files the list takes. */
  maxFiles?: number | undefined;
}

/** What adding files comes to: the new list, and the files that were refused, with the reason. */
export interface AddedFiles {
  files: File[];
  rejected: FileUploadRejection[];
}

/** The same file chosen twice: the same name, size and time of its last change. */
export const isSameFile = (a: File, b: File): boolean =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/**
 * The list once files are chosen or dropped, in the order they came, and the files refused: `type` (not in
 * `accept`), `size` (over `maxSize`) or `count` (no room: `maxFiles` reached, or, without `multiple`, a file was
 * already taken from the same choice). A file already in the list is skipped and not reported. Without
 * `multiple` the list starts again: the first file that passes replaces the one before.
 */
export const addFiles = (current: readonly File[], incoming: readonly File[], limits: FileLimits): AddedFiles => {
  const { accept, multiple, maxSize, maxFiles } = limits;
  const files = multiple ? [...current] : [];
  const room = multiple ? (maxFiles ?? Number.POSITIVE_INFINITY) : Math.min(1, maxFiles ?? 1);
  const rejected: FileUploadRejection[] = [];
  for (const file of incoming) {
    if (!matchesAccept(file, accept)) rejected.push({ file, reason: "type" });
    else if (maxSize !== undefined && file.size > maxSize) rejected.push({ file, reason: "size" });
    else if (files.some((other) => isSameFile(other, file))) continue;
    else if (files.length >= room) rejected.push({ file, reason: "count" });
    else files.push(file);
  }
  return { files, rejected };
};
