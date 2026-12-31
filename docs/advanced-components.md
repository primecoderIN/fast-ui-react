# Advanced components

| For                                               | Use                                                                                          |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| A search over commands, opened from a shortcut    | `CommandPalette` (the app opens it, usually on Ctrl or Cmd and K)                            |
| Panels with draggable, keyboard-operable dividers | `ResizablePanels`                                                                            |
| Moving items between two lists                    | `TransferList`                                                                               |
| Choosing through levels (country, region, city)   | `Cascader`                                                                                   |
| A text area that suggests people after "@"        | `MentionsInput`                                                                              |
| A guided walk through the page                    | `Tour` (a ring and a card for each step)                                                     |
| The page's main action in a corner                | `FloatingActionButton` (with `actions`, it opens a menu)                                     |
| A QR code for a link                              | `QRCode` (SVG, black on white whatever the theme)                                            |
| Full-screen zoomable image gallery                | `ImageLightbox` (Base UI modal with zoom, rotation & thumbnails)                             |
| AI chat messages, composer & reasoning traces     | `MessageBubble`, `MessageScroller`, `PromptInput`, `PromptSuggestions`, `Trace`, `CodeBlock` |
| Formatted text                                    | `RichTextEditor`, from [its own entry](#rich-text)                                           |

`QRCode` always draws dark on light, because a code with its colours inverted is not read by every scanner. It is an
image to a screen reader, named by `aria-label`: put the address in text beside it.

## Rich text

The editor is built on [TipTap](https://tiptap.dev), which an app installs only if it uses the editor:

```bash
npm install @tiptap/core @tiptap/pm @tiptap/react @tiptap/starter-kit
```

```tsx
import { RichTextEditor } from "@primecoderin/fast-ui-react/editor";
import { FormRichTextField } from "@primecoderin/fast-ui-react/editor-forms"; // with react-hook-form
```

The two are separate entries so that using the editor alone does not need `react-hook-form`, and using the forms
without the editor does not need TipTap. The value is HTML, with paragraphs, two heading levels, bulleted and
numbered lists, bold, italic, links and line breaks (Shift+Enter): only what the toolbar makes. Other elements,
pasted or typed through a shortcut, are dropped, and a link keeps only its address (no `class`, `target`, `rel`
or `title`). Ctrl or Cmd+K opens the link field; an address that is not allowed (`javascript:`) keeps it open,
marked invalid. **Clean the HTML on your server before showing text that another person wrote**: the editor's
schema limits what it writes, but a client can send anything. The editor's own `<style>` carries the provider's
nonce. Every text (the toolbar's names, the link field's buttons) comes through `labels`.
