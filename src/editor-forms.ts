// `@primecoderin/fast-ui-react/editor-forms`: the rich text editor bound to react-hook-form through its `control` and `name`.
// It needs both TipTap (see `@primecoderin/fast-ui-react/editor`) and react-hook-form, which is why it is an entry of its
// own: an app that uses the editor without react-hook-form never loads it, and one that uses the forms without the
// editor never loads TipTap.

export { FormRichTextField, type FormRichTextFieldProps } from "./patterns/RichTextEditor/FormRichTextField";
