"use client";

import { useEffect, useRef, useState, type CSSProperties, type Ref, type RefObject } from "react";
import { EditorContent, Extension, useEditor, useEditorState, type Editor, type Mark } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Bold, Heading2, Italic, Link2, List, ListOrdered, Redo2, Undo2 } from "lucide-react";
import { assignRef } from "../../utils/assign-ref";
import { cn } from "../../utils/cn";
import { useNonce } from "../../provider/nonce";
import { Button } from "../../components/Button/Button";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "../Toolbar/Toolbar";

/** The texts of the editor. The design system has no i18n, so the caller supplies them. */
export interface RichTextEditorLabels {
  /** The toolbar's accessible name, e.g. "Text formatting". */
  toolbar: string;
  /** The bold button, e.g. "Bold". */
  bold: string;
  /** The italic button, e.g. "Italic". */
  italic: string;
  /** The heading button, e.g. "Heading". */
  heading: string;
  /** The bulleted list button, e.g. "Bulleted list". */
  bulletList: string;
  /** The numbered list button, e.g. "Numbered list". */
  orderedList: string;
  /** The link button, e.g. "Link". It also names the group of the address field. */
  link: string;
  /** The undo button, e.g. "Undo". */
  undo: string;
  /** The redo button, e.g. "Redo". */
  redo: string;
  /** The accessible name of the address field of a link, e.g. "Link address". */
  linkUrl: string;
  /** Sets the link, e.g. "Apply". */
  linkApply: string;
  /** Takes the link off the selected text, e.g. "Remove link". */
  linkRemove: string;
  /** Closes the address field without changing the link, e.g. "Cancel". */
  linkCancel: string;
}

export interface RichTextEditorProps {
  /**
   * The text as HTML. An empty string for none. The editor writes paragraphs, headings (levels 2 and 3), bulleted
   * and numbered lists, bold, italic, links and line breaks (Shift+Enter). Anything else in a value it is given or in
   * pasted HTML is dropped (its text is kept), and a link keeps only its address, with
   * `rel="noopener noreferrer nofollow"`.
   */
  value: string;
  /** Called with the HTML as it is edited, or "" while the document is empty. */
  onValueChange: (value: string) => void;
  /** The texts of the toolbar and the link field. */
  labels: RichTextEditorLabels;
  /** Makes the text read only: the toolbar is off and the writing area says it is disabled. */
  disabled?: boolean | undefined;
  /** Draws the box red and marks the editor invalid for assistive technology. */
  invalid?: boolean | undefined;
  /** Marks the editor required for assistive technology; the label shows the asterisk. */
  required?: boolean | undefined;
  /** The height of the writing area at least, in pixels. Default 160. */
  minHeight?: number | undefined;
  /** What names the editor when there is no visible label. */
  "aria-label"?: string | undefined;
  /** The id of the element that names the editor, such as a field's label. */
  "aria-labelledby"?: string | undefined;
  /** The ids of the field's message and hint, read after the name. */
  "aria-describedby"?: string | undefined;
  /** The editor was left (focus moved out of the writing area). */
  onBlur?: (() => void) | undefined;
  /** The editor's box, for a form library to find the first invalid field. */
  editorRef?: Ref<HTMLDivElement> | undefined;
  /** Extra classes for the editor's box. Merged last. */
  className?: string | undefined;
}

/** What every link is written with. The editor sets no target, so a link opens where the page showing it decides. */
const LINK_REL = "noopener noreferrer nofollow";

/** An attribute of the link that is always the same: what a pasted or given link carries is not read. */
const fixedAttribute = (value: string | null) => ({ default: value, parseHTML: () => value });

/**
 * StarterKit with only what the toolbar offers. TipTap 3's StarterKit also brings quotes, inline code, code blocks,
 * rules, strikethrough and underline, which the value would then hold (from Markdown shortcuts, Ctrl+U or a paste)
 * though nothing on screen makes them. Line breaks (Shift+Enter) stay. A link keeps its address only: a pasted
 * class, target, title or rel is dropped.
 */
const KIT = StarterKit.extend({
  addExtensions() {
    return (this.parent?.() ?? []).map((extension) =>
      extension.name === "link"
        ? (extension as Mark).extend({
            addAttributes() {
              return {
                ...this.parent?.(),
                target: fixedAttribute(null),
                rel: fixedAttribute(LINK_REL),
                class: fixedAttribute(null),
                title: fixedAttribute(null),
              };
            },
          })
        : extension,
    );
  },
}).configure({
  // Headings 2 and 3 only: the page has its own heading 1, and deeper ones are rarely wanted in a text box.
  heading: { levels: [2, 3] },
  link: { openOnClick: false, autolink: true, HTMLAttributes: { target: null, rel: LINK_REL, class: null } },
  blockquote: false,
  code: false,
  codeBlock: false,
  horizontalRule: false,
  strike: false,
  underline: false,
});

/** What the writing area looks like: the elements TipTap writes, styled with the design system's tokens. */
const CONTENT = cn(
  "[&_.ProseMirror]:min-h-(--editor-min-height) [&_.ProseMirror]:px-3 [&_.ProseMirror]:py-2.5 [&_.ProseMirror]:text-body-sm [&_.ProseMirror]:text-fg [&_.ProseMirror]:outline-none",
  "[&_.ProseMirror_p]:m-0 [&_.ProseMirror_p+p]:mt-2",
  "[&_.ProseMirror_h2]:mt-3 [&_.ProseMirror_h2]:mb-1 [&_.ProseMirror_h2]:text-h4 [&_.ProseMirror_h2]:font-semibold [&_.ProseMirror_h3]:mt-3 [&_.ProseMirror_h3]:mb-1 [&_.ProseMirror_h3]:text-body [&_.ProseMirror_h3]:font-semibold",
  "[&_.ProseMirror_ol]:my-2 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:ps-6 [&_.ProseMirror_ul]:my-2 [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:ps-6",
  "[&_.ProseMirror_a]:text-primary-text [&_.ProseMirror_a]:underline",
);

const SHELL = cn(
  "overflow-hidden rounded-md border border-line bg-surface transition-[border-color,box-shadow] duration-150 ease-standard",
  "focus-within:border-primary-active focus-within:ring-3 focus-within:ring-primary/12",
  "data-disabled:bg-subtle data-disabled:text-fg-secondary data-invalid:border-error-solid data-invalid:ring-3 data-invalid:ring-error-solid/8",
);

/** The HTML of the document, or "" while it is empty (an empty editor holds one empty paragraph). */
const htmlOf = (editor: Editor): string => (editor.isEmpty ? "" : editor.getHTML());

/**
 * A text editor for formatted text: a toolbar of bold, italic, a heading, lists and a link over a writing area,
 * with the usual shortcuts: Ctrl or Cmd with B, I and Z, Ctrl or Cmd with K to open the link field, and Shift+Enter
 * for a line break. The value is HTML. The editor writes only those elements and drops the rest of what is pasted,
 * but a request to the app's server can carry any HTML, so the app cleans the value before it shows one person's
 * text to another. It is built on TipTap, so the app installs the TipTap packages to use it.
 */
export const RichTextEditor = ({
  value,
  onValueChange,
  labels,
  disabled = false,
  invalid = false,
  required = false,
  minHeight = 160,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  onBlur,
  editorRef,
  className,
}: RichTextEditorProps) => {
  // TipTap adds a <style> tag of its own; a strict Content-Security-Policy allows it only with the page's nonce.
  const nonce = useNonce();
  // Ctrl or Cmd+K opens the link field, which the toolbar's component owns: it puts its opener here.
  const linkShortcut = useRef<(() => void) | null>(null);
  // Made once: the editor reads its extensions when it is created.
  const [extensions] = useState(() => [
    KIT,
    Extension.create({
      name: "linkShortcut",
      addKeyboardShortcuts: () => ({
        "Mod-k": () => {
          const open = linkShortcut.current;
          if (!open) return false;
          open();
          return true;
        },
      }),
    }),
  ]);

  const attributes: Record<string, string> = {
    role: "textbox",
    "aria-multiline": "true",
    ...(ariaLabel ? { "aria-label": ariaLabel } : {}),
    ...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {}),
    ...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {}),
    ...(invalid ? { "aria-invalid": "true" } : {}),
    ...(required ? { "aria-required": "true" } : {}),
    ...(disabled ? { "aria-disabled": "true" } : {}),
  };

  const editor = useEditor({
    extensions,
    content: value,
    editable: !disabled,
    // Not on the server: the editor draws after the page loads, so server and browser agree (Next.js). Until then
    // `editor` is null and an empty box of the same size holds the place.
    immediatelyRender: false,
    // The toolbar subscribes to what it shows (`useEditorState` below), so the editor need not redraw everything.
    shouldRerenderOnTransaction: false,
    // Read when the editor is created; the provider's nonce does not change.
    ...(nonce ? { injectNonce: nonce } : {}),
    editorProps: { attributes },
    onUpdate: ({ editor: updated }) => {
      onValueChange(htmlOf(updated));
    },
    onBlur: () => {
      onBlur?.();
    },
  });

  return (
    <div
      ref={editorRef}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      className={cn(SHELL, className)}
      style={editor ? undefined : { minHeight: minHeight + 44 }}
    >
      {editor ? (
        <Surface
          editor={editor}
          value={value}
          labels={labels}
          disabled={disabled}
          minHeight={minHeight}
          attributes={attributes}
          linkShortcut={linkShortcut}
        />
      ) : null}
    </div>
  );
};

interface SurfaceProps {
  editor: Editor;
  value: string;
  labels: RichTextEditorLabels;
  disabled: boolean;
  minHeight: number;
  attributes: Record<string, string>;
  /** Where the surface puts what opens the link field, for the Ctrl or Cmd+K shortcut. */
  linkShortcut: RefObject<(() => void) | null>;
}

/** The toolbar, the link field and the writing area: what needs an editor to exist. */
const Surface = ({ editor, value, labels, disabled, minHeight, attributes, linkShortcut }: SurfaceProps) => {
  const [linkOpen, setLinkOpen] = useState(false);
  const [address, setAddress] = useState("");
  // The address was refused (a `javascript:` link): the field stays open and is marked invalid.
  const [refused, setRefused] = useState(false);
  const attributesKey = JSON.stringify(attributes);
  // What the toolbar shows follows the selection. The component subscribes to exactly this (re-rendering only when
  // it changes), because the editor object itself never changes and nothing else would redraw the buttons.
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      heading: current.isActive("heading", { level: 2 }),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
      link: current.isActive("link"),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  });

  // The props that can change after the editor is made.
  useEffect(() => {
    editor.setEditable(!disabled);
  }, [editor, disabled]);
  useEffect(() => {
    editor.setOptions({ editorProps: { attributes: JSON.parse(attributesKey) as Record<string, string> } });
  }, [editor, attributesKey]);
  // A value that arrives from outside (a form reset) replaces the document without calling `onValueChange` back.
  useEffect(() => {
    if (value !== htmlOf(editor)) editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);

  const run = (command: (chain: ReturnType<Editor["chain"]>) => ReturnType<Editor["chain"]>) => {
    command(editor.chain().focus()).run();
  };

  const openLink = () => {
    setAddress((editor.getAttributes("link")["href"] as string | undefined) ?? "");
    setRefused(false);
    setLinkOpen(true);
  };
  const closeLink = () => {
    setLinkOpen(false);
    setRefused(false);
    editor.commands.focus();
  };
  const applyLink = () => {
    const href = address.trim();
    if (href === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkOpen(false);
      return;
    }
    // The link extension refuses an address that could run script: the field then stays open, marked invalid.
    if (!editor.chain().extendMarkRange("link").setLink({ href }).run()) {
      setRefused(true);
      return;
    }
    setLinkOpen(false);
    setRefused(false);
    editor.commands.focus();
  };

  // The shortcut opens the field only while the editor can be written in.
  useEffect(() => {
    assignRef(linkShortcut, disabled ? null : openLink);
    return () => {
      assignRef(linkShortcut, null);
    };
  });

  return (
    <>
      <Toolbar aria-label={labels.toolbar} className="w-full flex-wrap rounded-none border-0 border-b border-line">
        <ToolbarButton
          icon={<Bold />}
          aria-label={labels.bold}
          pressed={state.bold}
          disabled={disabled}
          onClick={() => {
            run((chain) => chain.toggleBold());
          }}
        />
        <ToolbarButton
          icon={<Italic />}
          aria-label={labels.italic}
          pressed={state.italic}
          disabled={disabled}
          onClick={() => {
            run((chain) => chain.toggleItalic());
          }}
        />
        <ToolbarSeparator />
        <ToolbarButton
          icon={<Heading2 />}
          aria-label={labels.heading}
          pressed={state.heading}
          disabled={disabled}
          onClick={() => {
            run((chain) => chain.toggleHeading({ level: 2 }));
          }}
        />
        <ToolbarButton
          icon={<List />}
          aria-label={labels.bulletList}
          pressed={state.bulletList}
          disabled={disabled}
          onClick={() => {
            run((chain) => chain.toggleBulletList());
          }}
        />
        <ToolbarButton
          icon={<ListOrdered />}
          aria-label={labels.orderedList}
          pressed={state.orderedList}
          disabled={disabled}
          onClick={() => {
            run((chain) => chain.toggleOrderedList());
          }}
        />
        <ToolbarSeparator />
        <ToolbarButton
          icon={<Link2 />}
          aria-label={labels.link}
          pressed={state.link}
          disabled={disabled}
          onClick={openLink}
        />
        <ToolbarSeparator />
        <ToolbarButton
          icon={<Undo2 />}
          aria-label={labels.undo}
          disabled={disabled || !state.canUndo}
          onClick={() => {
            run((chain) => chain.undo());
          }}
        />
        <ToolbarButton
          icon={<Redo2 />}
          aria-label={labels.redo}
          disabled={disabled || !state.canRedo}
          onClick={() => {
            run((chain) => chain.redo());
          }}
        />
      </Toolbar>
      {linkOpen ? (
        // Not a <form>: the editor often sits in the app's form, and a form inside a form is not allowed (its submit
        // would reach the app's). Enter in the field applies instead.
        <div
          role="group"
          aria-label={labels.link}
          className="flex flex-wrap items-center gap-2 border-b border-line bg-subtle px-3 py-2"
        >
          <input
            // Text, not "url": a relative address ("/docs") is a fine link, and the app's form must not refuse to
            // submit over this field's own validation.
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            // The address field opens because the person asked for it, so the cursor goes straight into it.
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            aria-label={labels.linkUrl}
            aria-invalid={refused || undefined}
            value={address}
            className="m-0 h-8 min-w-48 flex-1 rounded-sm border border-line bg-surface px-2.5 text-body-sm text-fg outline-none focus:border-primary-active focus:ring-2 focus:ring-primary/12 aria-invalid:border-error-solid aria-invalid:ring-error-solid/8"
            onChange={(event) => {
              setAddress(event.target.value);
              setRefused(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                closeLink();
              } else if (event.key === "Enter") {
                // Also keeps the app's form from submitting.
                event.preventDefault();
                applyLink();
              }
            }}
          />
          <Button variant="primary" size="small" className="shadow-none" onClick={applyLink}>
            {labels.linkApply}
          </Button>
          {state.link ? (
            <Button
              variant="secondary"
              size="small"
              onClick={() => {
                editor.chain().focus().extendMarkRange("link").unsetLink().run();
                setLinkOpen(false);
              }}
            >
              {labels.linkRemove}
            </Button>
          ) : null}
          <Button variant="subtle" size="small" onClick={closeLink}>
            {labels.linkCancel}
          </Button>
        </div>
      ) : null}
      <EditorContent
        editor={editor}
        className={CONTENT}
        style={{ "--editor-min-height": `${String(minHeight)}px` } as CSSProperties}
      />
    </>
  );
};
