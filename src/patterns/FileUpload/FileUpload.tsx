"use client";

import { useId, useRef, useState, type DragEvent, type Ref } from "react";
import { Progress } from "@base-ui/react/progress";
import { File as FileIcon, UploadCloud, X } from "lucide-react";
import { cn } from "../../utils/cn";
import { Button } from "../../components/Button/Button";
import { formatFileSize, matchesAccept } from "./file-size";

/** The texts of the upload. The design system has no i18n, so the caller supplies them. */
export interface FileUploadLabels {
  /** What the drop area says before the button, e.g. "Drag files here or". */
  drop: string;
  /** The button that opens the file chooser, e.g. "Browse files". */
  browse: string;
  /** Accessible name of the button that removes a file, from its name: `(name) => `Remove ${name}``. */
  remove: (fileName: string) => string;
}

/** Why a file was not added. */
export type FileUploadRejectionReason = "type" | "size" | "count";

export interface FileUploadRejection {
  file: File;
  /** `type`: not in `accept`. `size`: larger than `maxSize`. `count`: there are `maxFiles` already. */
  reason: FileUploadRejectionReason;
}

/** What the app knows of a file that is being sent: how far it is, or what went wrong. */
export interface FileUploadStatus {
  /** From 0 to 100. A bar shows while it is a number. */
  progress?: number | undefined;
  /** The message, in the user's language, shown in red under the file. */
  error?: string | undefined;
}

export interface FileUploadProps {
  /** The chosen files, in the order they were added. */
  value: readonly File[];
  /** Called with the new list when files are added or removed. */
  onValueChange: (files: File[]) => void;
  labels: FileUploadLabels;
  /** The kinds of file it takes, as the file input writes them: `"image/*,.pdf"`. Anything if omitted. */
  accept?: string | undefined;
  /** Let several files be chosen. Otherwise a new choice replaces the one before. */
  multiple?: boolean | undefined;
  /** The largest a file may be, in bytes. */
  maxSize?: number | undefined;
  /** The most files the list takes. */
  maxFiles?: number | undefined;
  /**
   * Called with the files that were not added and why, so the app can tell the person in its own words. The files
   * that were fine are added regardless.
   */
  onReject?: ((rejections: FileUploadRejection[]) => void) | undefined;
  /** Progress and errors of the files, by file: the app sets them as it sends them. */
  statuses?: ReadonlyMap<File, FileUploadStatus> | undefined;
  /** A line in the drop area under the button: the limits, e.g. "PNG or JPG, up to 5 MB". */
  description?: string | undefined;
  /** The locale that writes the sizes, a BCP 47 tag. The page's if omitted. */
  locale?: string | undefined;
  disabled?: boolean | undefined;
  /** Draws the drop area red and marks it invalid for assistive technology. */
  invalid?: boolean | undefined;
  /** The field's name in a submitted form. */
  name?: string | undefined;
  id?: string | undefined;
  /** The accessible name of the drop area, for an upload with no label element of its own. */
  "aria-label"?: string | undefined;
  /** The id of the element that names the drop area, such as a field's label. */
  "aria-labelledby"?: string | undefined;
  /** The ids of the field's message and hint, read after the name. */
  "aria-describedby"?: string | undefined;
  /** The upload was left. */
  onBlur?: (() => void) | undefined;
  /** The button that opens the chooser, for a form library to focus the first invalid field. */
  buttonRef?: Ref<HTMLButtonElement> | undefined;
  className?: string | undefined;
}

const same = (a: File, b: File): boolean => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/**
 * A drop area and a button for choosing files, and the list of what was chosen, each with its size, a progress
 * bar if the app reports one, and a button that removes it. Files are checked against `accept`, `maxSize` and
 * `maxFiles` as they are added; what is refused is reported, not shown, so the app words it. The drop is for the
 * pointer; the button is for everyone else. Sending the files is the app's.
 */
export const FileUpload = ({
  value,
  onValueChange,
  labels,
  accept,
  multiple = false,
  maxSize,
  maxFiles,
  onReject,
  statuses,
  description,
  locale,
  disabled = false,
  invalid = false,
  name,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  onBlur,
  buttonRef,
  className,
}: FileUploadProps) => {
  const input = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const listId = useId();

  const add = (incoming: File[]) => {
    const next = multiple ? [...value] : [];
    const rejected: FileUploadRejection[] = [];
    for (const file of incoming) {
      if (!matchesAccept(file, accept)) rejected.push({ file, reason: "type" });
      else if (maxSize !== undefined && file.size > maxSize) rejected.push({ file, reason: "size" });
      else if (next.some((other) => same(other, file))) continue;
      else if (maxFiles !== undefined && next.length >= maxFiles) rejected.push({ file, reason: "count" });
      else next.push(file);
    }
    // One file only: the last of those chosen together.
    const result = multiple ? next : next.slice(-1);
    if (rejected.length > 0) onReject?.(rejected);
    if (result.length !== value.length || result.some((file, at) => file !== value[at])) onValueChange(result);
  };

  const onDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    add([...event.dataTransfer.files]);
  };

  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      <div
        role="group"
        {...(id ? { id } : {})}
        {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
        {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
        {...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {})}
        aria-invalid={invalid || undefined}
        data-invalid={invalid || undefined}
        data-dragging={isDragging || undefined}
        data-disabled={disabled || undefined}
        className={cn(
          "flex flex-col items-center gap-2 rounded-lg border border-dashed border-line-strong bg-surface px-4 py-6 text-center text-body-sm text-fg-secondary transition-colors",
          "data-dragging:border-primary data-dragging:bg-primary-pale data-invalid:border-error-solid data-disabled:cursor-not-allowed data-disabled:bg-subtle",
        )}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false);
        }}
        onDrop={onDrop}
      >
        <UploadCloud aria-hidden="true" className="size-6 text-fg-tertiary" />
        <span>{labels.drop}</span>
        <Button
          ref={buttonRef}
          variant="secondary"
          size="small"
          disabled={disabled}
          aria-describedby={value.length > 0 ? listId : undefined}
          onClick={() => {
            input.current?.click();
          }}
          onBlur={onBlur}
        >
          {labels.browse}
        </Button>
        {description ? <span className="text-caption text-fg-tertiary">{description}</span> : null}
        {/* The chooser's own input stays out of the page: the button above opens it. */}
        <input
          ref={input}
          type="file"
          hidden
          tabIndex={-1}
          aria-hidden="true"
          multiple={multiple}
          disabled={disabled}
          {...(accept ? { accept } : {})}
          {...(name ? { name } : {})}
          onChange={(event) => {
            add([...(event.target.files ?? [])]);
            // The same file chosen again after it was removed must still be a change.
            event.target.value = "";
          }}
        />
      </div>

      {value.length > 0 ? (
        <ul id={listId} className="m-0 flex list-none flex-col gap-2 p-0">
          {value.map((file, at) => {
            const status = statuses?.get(file);
            const nameId = `${listId}-${String(at)}`;
            return (
              <li key={`${file.name}-${String(file.size)}-${String(file.lastModified)}`} className="flex flex-col gap-1.5 rounded-md border border-line bg-surface px-3 py-2">
                <div className="flex items-center gap-2.5">
                  <FileIcon aria-hidden="true" className="size-4 shrink-0 text-fg-secondary" />
                  <span id={nameId} className="min-w-0 flex-1 truncate text-body-sm text-fg">
                    {file.name}
                  </span>
                  <span className="shrink-0 text-caption text-fg-secondary">{formatFileSize(file.size, locale)}</span>
                  <Button
                    variant="subtle"
                    size="small"
                    disabled={disabled}
                    aria-label={labels.remove(file.name)}
                    icon={<X />}
                    onClick={() => {
                      onValueChange(value.filter((other) => other !== file));
                    }}
                  />
                </div>
                {status?.progress !== undefined ? (
                  <Progress.Root value={status.progress} aria-labelledby={nameId}>
                    <Progress.Track className="relative block h-1.5 overflow-hidden rounded-pill bg-primary-light">
                      <Progress.Indicator className="block h-full rounded-pill bg-primary transition-[width] duration-200 ease-standard motion-reduce:transition-none" />
                    </Progress.Track>
                  </Progress.Root>
                ) : null}
                {status?.error ? <span className="text-caption text-error-text">{status.error}</span> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
};
