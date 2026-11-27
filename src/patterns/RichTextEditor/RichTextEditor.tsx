"use client";

import { useEffect, useState, type CSSProperties, type Ref } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Heading2, Italic, Link2, List, ListOrdered, Redo2, Undo2 } from "lucide-react";
import { cn } from "../../utils/cn";
import { Button } from "../../components/Button/Button";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "../Toolbar/Toolbar";

/** The texts of the editor. The design system has no i18n, so the caller supplies them. */
export interface RichTextEditorLabels {
  /** The toolbar's accessible name, e.g. "Text formatting". */
  toolbar: string;
  bold: string;
  italic: string;
  /** The heading button, e.g. "Heading". */
  heading: string;
  bulletList: string;
  orderedList: string;
  /** The link button, e.g. "Link". */
  link: string;
  undo: string;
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
  /** The text as HTML. An empty string for none. Paragraphs, headings, lists, bold, italic and links. */
  value: string;
  /** Called with the HTML as it is edited, or "" while the document is empty. */
  onValueChange: (value: string) => void;
  labels: RichTextEditorLabels;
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
  className?: string | undefined;
}

/** What the writing area looks like: the elements TipTap writes, styled with the design system's tokens. */
const CONTENT = cn(
  "[&_.ProseMirror]:min-h-(--editor-min-height) [&_.ProseMirror]:px-3 [&_.ProseMirror]:py-2.5 [&_.ProseMirror]:text-body-sm [&_.ProseMirror]:text-fg [&_.ProseMirror]:outline-none",
  "[&_.ProseMirror_p]:m-0 [&_.ProseMirror_p+p]:mt-2",
  "[&_.ProseMirror_h2]:mt-3 [&_.ProseMirror_h2]:mb-1 [&_.ProseMirror_h2]:text-h4 [&_.ProseMirror_h2]:font-semibold [&_.ProseMirror_h3]:mt-3 [&_.ProseMirror_h3]:mb-1 [&_.ProseMirror_h3]:text-body [&_.ProseMirror_h3]:font-semibold",
  "[&_.ProseMirror_ul]:my-2 [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:ps-6 [&_.ProseMirror_ol]:my-2 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:ps-6",
  "[&_.ProseMirror_a]:text-primary-text [&_.ProseMirror_a]:underline [&_.ProseMirror_blockquote]:ms-0 [&_.ProseMirror_blockquote]:border-s-2 [&_.ProseMirror_blockquote]:border-line-strong [&_.ProseMirror_blockquote]:ps-3 [&_.ProseMirror_blockquote]:text-fg-secondary",
);

const SHELL = cn(
  "overflow-hidden rounded-md border border-line bg-surface transition-[border-color,box-shadow] duration-150 ease-standard",
  "focus-within:border-primary-active focus-within:ring-3 focus-within:ring-primary/12",
  "data-invalid:border-error-solid data-invalid:ring-3 data-invalid:ring-error-solid/8 data-disabled:bg-subtle data-disabled:text-fg-secondary",
);

/** The HTML of the document, or "" while it is empty (an empty editor holds one empty paragraph). */
const htmlOf = (editor: Editor): string => (editor.isEmpty ? "" : editor.getHTML());

/**
 * A text editor for formatted text: a toolbar of bold, italic, a heading, lists and a link over a writing area,
 * with the usual shortcuts (Ctrl or Cmd with B, I, K, Z). The value is HTML, which the app must clean before it
 * shows text from another person (the editor writes only the elements above, but pasted HTML is the visitor's).
 * It is built on TipTap, so the app installs the TipTap packages to use it.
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
  const attributes: Record<string, string> = {
    role: "textbox",
    "aria-multiline": "true",
    ...(ariaLabel ? { "aria-label": ariaLabel } : {}),
    ...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {}),
    ...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {}),
    ...(invalid ? { "aria-invalid": "true" } : {}),
    ...(required ? { "aria-required": "true" } : {}),
  };

  const editor = useEditor({
    // Headings 2 and 3 only: the page has its own heading 1, and deeper ones are rarely wanted in a text box.
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true } })],
    content: value,
    editable: !disabled,
    // Not on the server: the editor draws after the page loads, so server and browser agree (Next.js). Until then
    // `editor` is null and an empty box of the same size holds the place.
    immediatelyRender: false,
    // The toolbar subscribes to what it shows (`useEditorState` below), so the editor need not redraw everything.
    shouldRerenderOnTransaction: false,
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
      {editor ? <Surface editor={editor} value={value} labels={labels} disabled={disabled} minHeight={minHeight} attributes={attributes} /> : null}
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
}

/** The toolbar, the link field and the writing area: what needs an editor to exist. */
const Surface = ({ editor, value, labels, disabled, minHeight, attributes }: SurfaceProps) => {
  const [linkOpen, setLinkOpen] = useState(false);
  const [address, setAddress] = useState("");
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
    setLinkOpen(true);
  };
  const closeLink = () => {
    setLinkOpen(false);
    editor.commands.focus();
  };

  return (
    <>
      <Toolbar aria-label={labels.toolbar} className="w-full flex-wrap rounded-none border-0 border-b border-line">
        <ToolbarButton icon={<Bold />} aria-label={labels.bold} pressed={state.bold} disabled={disabled} onClick={() => { run((chain) => chain.toggleBold()); }} />
        <ToolbarButton icon={<Italic />} aria-label={labels.italic} pressed={state.italic} disabled={disabled} onClick={() => { run((chain) => chain.toggleItalic()); }} />
        <ToolbarSeparator />
        <ToolbarButton icon={<Heading2 />} aria-label={labels.heading} pressed={state.heading} disabled={disabled} onClick={() => { run((chain) => chain.toggleHeading({ level: 2 })); }} />
        <ToolbarButton icon={<List />} aria-label={labels.bulletList} pressed={state.bulletList} disabled={disabled} onClick={() => { run((chain) => chain.toggleBulletList()); }} />
        <ToolbarButton icon={<ListOrdered />} aria-label={labels.orderedList} pressed={state.orderedList} disabled={disabled} onClick={() => { run((chain) => chain.toggleOrderedList()); }} />
        <ToolbarSeparator />
        <ToolbarButton icon={<Link2 />} aria-label={labels.link} pressed={state.link} disabled={disabled} onClick={openLink} />
        <ToolbarSeparator />
        <ToolbarButton icon={<Undo2 />} aria-label={labels.undo} disabled={disabled || !state.canUndo} onClick={() => { run((chain) => chain.undo()); }} />
        <ToolbarButton icon={<Redo2 />} aria-label={labels.redo} disabled={disabled || !state.canRedo} onClick={() => { run((chain) => chain.redo()); }} />
      </Toolbar>
      {linkOpen ? (
        <form
          className="flex flex-wrap items-center gap-2 border-b border-line bg-subtle px-3 py-2"
          onSubmit={(event) => {
            event.preventDefault();
            const href = address.trim();
            if (href === "") editor.chain().focus().extendMarkRange("link").unsetLink().run();
            else editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
            setLinkOpen(false);
          }}
        >
          <input
            type="url"
            // The address field opens because the person asked for it, so the cursor goes straight into it.
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            aria-label={labels.linkUrl}
            value={address}
            className="m-0 h-8 min-w-48 flex-1 rounded-sm border border-line bg-surface px-2.5 text-body-sm text-fg outline-none focus:border-primary-active focus:ring-2 focus:ring-primary/12"
            onChange={(event) => {
              setAddress(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                closeLink();
              }
            }}
          />
          <Button type="submit" variant="primary" size="small" className="shadow-none">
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
        </form>
      ) : null}
      <EditorContent editor={editor} className={CONTENT} style={{ "--editor-min-height": `${String(minHeight)}px` } as CSSProperties} />
    </>
  );
};
