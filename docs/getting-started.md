# Getting started

```bash
npm install @primecoderin/fast-ui-react
```

The package needs React 19 in the app (`react` and `react-dom`, which a React app already has). Everything else,
Base UI included, comes with it. Three features live in their own entries, so an app that does not use them never
installs, downloads or bundles what they need:

| You use                                                                        | Import from                                | Also install                                                                   |
| ------------------------------------------------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------ |
| Components, patterns, theming                                                  | `@primecoderin/fast-ui-react`              | nothing                                                                        |
| Form fields bound to react-hook-form ([Forms](forms.md))                       | `@primecoderin/fast-ui-react/forms`        | `react-hook-form` 7.91 or later 7.x                                            |
| Charts ([Charts](charts.md))                                                   | `@primecoderin/fast-ui-react/charts`       | `recharts` 3.11 or later 3.x                                                   |
| The rich text editor ([Advanced components](advanced-components.md#rich-text)) | `@primecoderin/fast-ui-react/editor`       | `@tiptap/core @tiptap/pm @tiptap/react @tiptap/starter-kit`, 3.35 or later 3.x |
| The rich text editor as a form field                                           | `@primecoderin/fast-ui-react/editor-forms` | the TipTap packages and `react-hook-form`                                      |

These are optional peer dependencies with those ranges (`peerDependencies` in `package.json`): an app on Recharts 2
or TipTap 2 gets a peer-dependency warning from npm and must upgrade to use that entry.

**1. Import the stylesheet once**, at the app's entry. It carries the font, the tokens, the base rules and every
Tailwind class the components use, so the app needs no Tailwind and no font of its own:

```ts
import "@primecoderin/fast-ui-react/styles.css";
```

The font is Inter, served from the package's own files (`dist/fonts/`): no `<link>` to add and no request to
another site, so a Content-Security-Policy of `font-src 'self'` allows it. One variable file per character set
covers every weight, and a browser downloads only the files whose characters a page shows (47 KB for English), and
none if the app sets another font with `createTheme`. A right-to-left page uses Arial instead, since Inter has no
Hebrew or Arabic. The font's licence (SIL Open Font License) ships next to it.

**2. Wrap the app in the provider.** It sets `data-theme` and `dir` on `<html>`, applies tenant branding, and
hosts the toaster and the shared tooltip delay.

```tsx
import { Button, DesignSystemProvider } from "@primecoderin/fast-ui-react";

export const App = () => (
  <DesignSystemProvider themeMode="light" direction="ltr">
    <Button variant="primary">Save</Button>
  </DesignSystemProvider>
);
```

## Vite and other frameworks

- **Vite** needs no plugin and no configuration: the same three steps. The package's own Storybook runs on Vite.
- **Next.js** has [its own page](nextjs.md).
- **React Router, Remix, TanStack Start, Astro and others** are not tested yet. The package is ESM, ships plain CSS
  and starts its components with `"use client"`, so any React 19 app whose bundler imports a `.css` file should work.
  Please report a problem with the framework and its version.

## Next steps

- **Your brand and fonts:** [Theme, branding and tokens](theming.md).
- **Next.js:** [Next.js](nextjs.md) (Server Components, `"use client"`, App Router and Pages Router).
- **Forms:** [Forms](forms.md), plain fields and react-hook-form fields.
- **Styling one component:** [Styling and customization](customization.md); types: [TypeScript](typescript.md).
- **Every component, with its props:** [Components](components.md).
- **Right to left, translation, accessibility:** [Internationalization](internationalization.md), [Accessibility](accessibility.md).
- **Something not working:** [Troubleshooting and FAQ](faq.md).
