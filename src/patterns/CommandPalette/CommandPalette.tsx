"use client";

import { useId, useState, type ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Search } from "lucide-react";
import { cn } from "../../utils/cn";
import * as popup from "../../utils/popup";
import { Kbd } from "../../components/Kbd/Kbd";

export interface CommandItem {
  /** Identifies the command in its group. Any text: the palette does not use it in an element's id. */
  id: string;
  /** The command's name, in the user's language. Typing finds it. */
  label: string;
  /** A glyph before the label. */
  icon?: ReactNode | undefined;
  /** The keys that do it without the palette, written at the end of the row: "Ctrl+N". For reminding only. */
  shortcut?: string | undefined;
  /** Other words that find the command: "preferences" for "Settings". */
  keywords?: readonly string[] | undefined;
  /** Runs the command. The palette closes first. */
  onSelect: () => void;
  /** Listed but cannot run: the arrow keys pass over it. */
  disabled?: boolean | undefined;
}

export interface CommandGroup {
  /** Identifies the group. */
  id: string;
  /** A small heading over the group's commands. */
  label?: string | undefined;
  /** The group's commands, in order. A command may be in more than one group. */
  items: readonly CommandItem[];
}

/** The texts of the palette. The design system has no i18n, so the caller supplies them. */
export interface CommandPaletteLabels {
  /** The palette's accessible name, e.g. "Command palette". */
  title: string;
  /** The search field's placeholder and accessible name, e.g. "Type a command or search". */
  placeholder: string;
  /** Shown when nothing matches, e.g. "No results". */
  noResults: string;
}

export interface CommandPaletteProps {
  /** Whether the palette is open. Each opening starts with an empty search. */
  open: boolean;
  /** Called with `false` when the palette closes: Escape, a click outside, or a command run. */
  onOpenChange: (open: boolean) => void;
  /** The commands, in groups, in the order they are listed. */
  groups: readonly CommandGroup[];
  /** The palette's name, the search field's placeholder and the no-results text. */
  labels: CommandPaletteLabels;
}

/** The commands that match the typed text: every word of it is found in the label or the keywords. */
const matches = (item: CommandItem, query: string): boolean => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = [item.label, ...(item.keywords ?? [])].join(" ").toLowerCase();
  return words.every((word) => haystack.includes(word));
};

/**
 * A search box over a list of commands, opened over the page: type to narrow the list, the arrow keys move through
 * it, Enter runs the command and Escape closes. The app opens it, usually from a shortcut such as Ctrl or Cmd and
 * K, and says what each command does. To a screen reader it is a dialog holding a combobox whose list is announced.
 */
export const CommandPalette = ({ open, onOpenChange, groups, labels }: CommandPaletteProps) => (
  <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-1100 bg-scrim backdrop-blur-[2px] transition-opacity duration-150 ease-standard data-ending-style:opacity-0 data-starting-style:opacity-0" />
      {/* The content is mounted when the palette opens, so each opening starts with an empty search. */}
      <PaletteBody
        groups={groups}
        labels={labels}
        onClose={() => {
          onOpenChange(false);
        }}
      />
    </Dialog.Portal>
  </Dialog.Root>
);

interface PaletteBodyProps {
  groups: readonly CommandGroup[];
  labels: CommandPaletteLabels;
  onClose: () => void;
}

/** A command as listed: the command and its place in the whole list, which names its element. */
interface Entry {
  item: CommandItem;
  index: number;
}

const PaletteBody = ({ groups, labels, onClose }: PaletteBodyProps) => {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  // Each command is an entry with its place in the list, so the same command in two groups is two options, and the
  // ids are built from the palette's own id and those places (an app's ids may hold spaces, or repeat).
  const shown: { group: CommandGroup; groupIndex: number; entries: Entry[] }[] = [];
  let count = 0;
  for (const [groupIndex, group] of groups.entries()) {
    const entries: Entry[] = [];
    for (const item of group.items) {
      if (matches(item, query)) {
        entries.push({ item, index: count });
        count += 1;
      }
    }
    if (entries.length > 0) shown.push({ group, groupIndex, entries });
  }
  const flat = shown.flatMap(({ entries }) => entries);
  const enabled = flat.filter(({ item }) => !item.disabled);
  const current = enabled[Math.min(active, Math.max(enabled.length - 1, 0))];
  const optionId = (index: number) => `${listId}-option-${String(index)}`;
  const empty = flat.length === 0;

  const run = (item: CommandItem) => {
    if (item.disabled) return;
    onClose();
    item.onSelect();
  };

  const move = (to: number) => {
    if (enabled.length === 0) return;
    setActive((to + enabled.length) % enabled.length);
  };

  return (
    <Dialog.Popup
      aria-label={labels.title}
      className={cn(
        "fixed inset-x-0 top-[12vh] z-1100 mx-auto flex max-h-[min(30rem,76vh)] w-[min(36rem,92vw)] flex-col overflow-hidden rounded-lg border border-line bg-surface text-fg shadow-modal outline-none",
        "transition-[opacity,scale] duration-150 ease-standard data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0",
      )}
    >
      <Dialog.Title className="sr-only">{labels.title}</Dialog.Title>
      <div className="flex items-center gap-2.5 border-b border-line px-4">
        <Search aria-hidden="true" className="size-4.5 shrink-0 text-fg-tertiary" />
        <input
          type="text"
          role="combobox"
          // The list is open while it has commands to show; with none, the status under it says so.
          aria-expanded={!empty}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-label={labels.placeholder}
          {...(current ? { "aria-activedescendant": optionId(current.index) } : {})}
          autoComplete="off"
          spellCheck={false}
          placeholder={labels.placeholder}
          value={query}
          className="m-0 h-12 min-w-0 flex-1 border-0 bg-transparent p-0 text-body text-fg outline-none placeholder:text-fg-tertiary"
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={(event) => {
            const at = current ? enabled.indexOf(current) : 0;
            if (event.key === "ArrowDown") move(at + 1);
            else if (event.key === "ArrowUp") move(at - 1);
            else if (event.key === "Home") move(0);
            else if (event.key === "End") move(enabled.length - 1);
            else if (event.key === "Enter") {
              if (current) run(current.item);
            } else return;
            event.preventDefault();
          }}
        />
      </div>
      <div
        id={listId}
        role="listbox"
        aria-label={labels.title}
        hidden={empty}
        className="min-h-0 flex-1 overflow-y-auto p-1.5"
      >
        {shown.map(({ group, groupIndex, entries }) => {
          const headingId = `${listId}-group-${String(groupIndex)}`;
          return (
            <div
              key={`${group.id}-${String(groupIndex)}`}
              role="group"
              {...(group.label ? { "aria-labelledby": headingId } : {})}
            >
              {group.label ? (
                <p
                  id={headingId}
                  aria-hidden="true"
                  className="m-0 px-2.5 pt-2 pb-1 text-caption font-semibold text-fg-secondary"
                >
                  {group.label}
                </p>
              ) : null}
              {entries.map((entry) => {
                const { item } = entry;
                const isCurrent = entry === current;
                return (
                  // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus -- keyboard navigation is owned by the combobox input via aria-activedescendant
                  <div
                    key={`${item.id}-${String(entry.index)}`}
                    id={optionId(entry.index)}
                    role="option"
                    aria-selected={isCurrent}
                    aria-disabled={item.disabled || undefined}
                    className={cn(popup.item, "cursor-pointer", item.disabled && "cursor-not-allowed")}
                    {...(isCurrent ? { "data-highlighted": "" } : {})}
                    {...(item.disabled ? { "data-disabled": "" } : {})}
                    onMouseMove={() => {
                      const at = enabled.indexOf(entry);
                      if (at !== -1 && !isCurrent) setActive(at);
                    }}
                    onClick={() => {
                      run(item);
                    }}
                  >
                    {item.icon ? <span className="inline-flex shrink-0 [&_svg]:size-4">{item.icon}</span> : null}
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.shortcut ? <Kbd>{item.shortcut}</Kbd> : null}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      {/* Outside the list, where only options may be, and always there, so a screen reader hears its text change. */}
      <p
        role="status"
        className={cn("m-0 text-center text-body-sm text-fg-secondary", empty ? "px-3 py-6" : "sr-only")}
      >
        {empty ? labels.noResults : ""}
      </p>
    </Dialog.Popup>
  );
};
