---
name: fast-ui-react
description: Build accessible, SSR-safe React 19 interfaces using @primecoderin/fast-ui-react's 182 Base UI & Tailwind CSS 4 components, 30 react-hook-form fields, 29 zero-dependency hooks, 161 --fast-* runtime design tokens, Recharts charts, TipTap rich text editor, and AI chat UI primitives.
---

# @primecoderin/fast-ui-react — Agent Skill Guide

Use this skill whenever generating, refactoring, theming, or reviewing React 19 / Next.js code that uses `@primecoderin/fast-ui-react`.

## 1. Setup & Stylesheet Modes

Install the library (requires only React 19):

```bash
npm install @primecoderin/fast-ui-react
```

Choose **one** stylesheet setup:

- **Apps without Tailwind CSS** (ready-made minified stylesheet + bundled Inter variable font):
  ```tsx
  import "@primecoderin/fast-ui-react/styles.css";
  ```
- **Apps running Tailwind CSS 4** (unprocessed tokens + base rules, zero duplicate utilities):
  ```css
  @import "tailwindcss";
  @import "@primecoderin/fast-ui-react/foundation.css";
  @source "../node_modules/@primecoderin/fast-ui-react/dist";
  ```

Wrap your app root in `DesignSystemProvider` (in Next.js App Router, inside a `"use client"` wrapper):

```tsx
import { DesignSystemProvider } from "@primecoderin/fast-ui-react";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <DesignSystemProvider themeMode="system" direction="ltr">
      {children}
    </DesignSystemProvider>
  );
}
```

## 2. Modular Entries (Optional Peers Stay Tree-Shaken)

| Entry import                               | Contents                                                                                                                                             | Extra peer dependencies                                     |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `@primecoderin/fast-ui-react`              | Core components, patterns, plain form fields (`PasswordField`, `CurrencyField`, etc.), `TreeTable`, `VirtualList`, `ImageLightbox`, AI chat, theming | None (React 19 only)                                        |
| `@primecoderin/fast-ui-react/forms`        | 30 typed `Form*Field` components bound to `react-hook-form` (`FormTextField`, `FormPasswordField`, `FormCurrencyField`, `FormDateInputField`, …)     | `react-hook-form`                                           |
| `@primecoderin/fast-ui-react/charts`       | 6 Recharts-backed charts (`LineChart`, `AreaChart`, `BarChart`, `DonutChart`, `GaugeChart`, `Sparkline`) reading `--fast-chart-*` tokens             | `recharts`                                                  |
| `@primecoderin/fast-ui-react/editor`       | Accessible `RichTextEditor` with formatting toolbar                                                                                                  | `@tiptap/core @tiptap/pm @tiptap/react @tiptap/starter-kit` |
| `@primecoderin/fast-ui-react/editor-forms` | `FormRichTextField` binding `RichTextEditor` to `react-hook-form`                                                                                    | TipTap packages + `react-hook-form`                         |
| `@primecoderin/fast-ui-react/hooks`        | 29 zero-dependency React 19 & SSR-safe hooks (`useTheme`, `useDisclosure`, `useDebouncedValue`, `useLocalStorage`, `useHotkeys`, `useBreakpoint`, …) | None (React 19 only)                                        |

## 3. Core Conventions

1. **Prop naming:** Controlled inputs use `value` / `onValueChange` (passing the new value, not an event); toggles use `checked` / `onCheckedChange` or `pressed` / `onPressedChange`; overlays use `open` / `onOpenChange`; accessible names use `aria-label`.
2. **No hard-coded text:** Components carry no built-in product copy — pass `label`, `title`, or `labels` (pickers, toasts, and a few widgets provide exported `ENGLISH_*_LABELS` defaults for convenience while supporting full translation).
3. **Tokens & logical CSS only:** Style with `--fast-*` Tailwind utilities (`bg-surface`, `bg-subtle`, `text-fg`, `text-fg-secondary`, `border-line`, `bg-primary`, `text-on-primary`, `rounded-pill`, `shadow-card`) and logical properties (`ps-*`, `pe-*`, `ms-*`, `me-*`, `inset-s-*`, `text-start`) so dark mode and RTL work automatically.
4. **Runtime multi-tenant branding:** Call `createTheme({ branding: { primary, onPrimary }, tokens, light, dark })` and pass `theme={...}` (with optional CSP `nonce`) to `DesignSystemProvider`.
5. **Next.js App Router:** Pure helpers (`createTheme`, `cn`, `evaluatePasswordStrength`, `parseLocaleNumber`, `TOKEN_NAMES`) are Server-Component safe; interactive components include `"use client"`.
6. **AI chat primitives:** Compose `MessageScroller`, `MessageBubble` (uses `sender="user" | "assistant" | "system"` to avoid `jsx-a11y/aria-role` conflicts), `PromptInput`, `PromptSuggestions`, `Trace`, and `CodeBlock`.

## 4. MCP Server Verification Workflow

Connect the offline MCP server for exact props, token values, and tested Storybook examples:

```bash
claude mcp add fast-ui -- npx -y @primecoderin/fast-ui-react-mcp
```

1. Call `get_overview` for setup and entry layout.
2. Call `get_export` and `get_examples` before writing code for any component or hook.
3. Call `list_tokens` before choosing any colour, radius, shadow, or typography class.
