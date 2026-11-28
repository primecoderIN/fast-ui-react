// `@primecoderin/fast-ui-react/editor`: the rich text editor, built on TipTap. It is a separate entry so that the TipTap
// packages (`@tiptap/core`, `@tiptap/pm`, `@tiptap/react`, `@tiptap/starter-kit`) are needed only by an app that
// imports it: the main entry never loads them. Its react-hook-form field is `FormRichTextField` in
// `@primecoderin/fast-ui-react/editor-forms`, so using the editor alone does not need react-hook-form.

export {
  RichTextEditor,
  type RichTextEditorLabels,
  type RichTextEditorProps,
} from "./patterns/RichTextEditor/RichTextEditor";
