# Architecture

How the package is put together: what is in the repository, how it is built and what an app receives.

## The repository

| Folder                                                                              | Content                                                                                                                                     |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/`                                                                   | Single controls and marks: `Button`, `Menu`, `Tooltip`, `Tabs` and the like                                                                 |
| `src/patterns/`                                                                     | Compositions of components: form fields, pickers, dialogs, tables, charts, the editor                                                       |
| `src/provider/`                                                                     | `DesignSystemProvider`                                                                                                                      |
| `src/theme/`                                                                        | `createTheme`, tenant branding, theme switching, the generated token names                                                                  |
| `src/styles/`                                                                       | The CSS: `tokens.css` (the `--fast-*` variables), `theme.css` (Tailwind's mappings), `global.css`, `fonts.css` and the generated font files |
| `src/hooks/`, `src/utils/`, `src/types/`, `src/icons/`                              | Hooks, `cn()`, shared types, the icon set                                                                                                   |
| `src/index.ts`, `forms.ts`, `charts.ts`, `editor.ts`, `editor-forms.ts`, `hooks.ts` | The six entries. The package exports only what these export                                                                                 |
| `stories/`                                                                          | The Storybook documentation (the components, and `guides/`, which renders `docs/`), and the tests that run on it                            |
| `tests/unit/`                                                                       | Pure logic, tested in Node                                                                                                                  |
| `mcp/`                                                                              | The MCP server for coding assistants (`@primecoderin/fast-ui-react-mcp`)                                                                    |
| `scripts/`                                                                          | Generators: token names, fonts, the MCP catalogue, the component reference, `llms.txt`                                                      |
| `docs/`                                                                             | These guides                                                                                                                                |

## The layers

```
Base UI            behaviour: roles, keyboard, focus, positioning       (unstyled)
Tailwind CSS 4     every style, from the --fast-* tokens                 (no Tailwind palette)
CVA + cn()         variants, and class merging with the caller's className
Components         one concern each, no text of their own
Patterns           compositions: the form fields, pickers, dialogs ...
```

A component imports only from this package's `src/` and its dependencies; one that needs the app's translations,
routing or data does not belong here. See [Prop conventions](conventions.md) for how the props are named.

## Entries and optional dependencies

The main and `/hooks` entries never reach an optional package. `react-hook-form`, `recharts` and TipTap each sit behind an
entry of their own (`/forms`, `/charts`, `/editor`, `/editor-forms`), declared as optional peer dependencies, so an
app that does not use them installs and bundles none of them. A unit test (`tests/unit/entries.test.ts`) fails if
the main or hooks entry starts importing one.

## What the build produces

| File                                                                        | Made by             | Content                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------------------------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dist/index.js`, `dist/**/*.js`                                             | Vite (library mode) | one ES module per source file, `index.js` re-exporting them, so an app's bundler keeps only what it imports. Dependencies stay imports. Component modules start with `"use client"`; the pure helpers (`createTheme`, `cn`, the token names) do not, so a Server Component can call them. The React Compiler runs on it, so it imports `react/compiler-runtime` (React 19) |
| `dist/**/*.d.ts`                                                            | `tsc`               | the type declarations                                                                                                                                                                                                                                                                                                                                                      |
| `dist/styles.css`                                                           | Tailwind CLI        | the ready-made, minified stylesheet, with the font's `@font-face` rules                                                                                                                                                                                                                                                                                                    |
| `dist/foundation.css`, `fonts.css`, `tokens.css`, `theme.css`, `global.css` | copied              | the unprocessed foundation for apps with their own Tailwind (see [Theme, branding and tokens](theming.md))                                                                                                                                                                                                                                                                 |
| `dist/fonts/`                                                               | copied              | Inter's variable WOFF2 files, one per character set, and the font's licence; both stylesheets point to them                                                                                                                                                                                                                                                                |

The package also ships `CHANGELOG.md`, `LICENSE`, `llms.txt` and `llms-full.txt` (see [AI coding assistants](ai-assistants.md)).

## Generated files

Do not edit these by hand; the command regenerates them.

| File                                                                                              | Command                                | From                                                                                           |
| ------------------------------------------------------------------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `src/theme/token-names.ts`                                                                        | `npm run tokens` (the build runs it)   | `src/styles/tokens.css`                                                                        |
| `src/styles/fonts.css`, `src/styles/fonts/`                                                       | `npm run fonts` (the build runs it)    | the `@fontsource-variable/inter` devDependency                                                 |
| `mcp/catalog.json`                                                                                | `npm run mcp:build` (the tests run it) | the source, the stories and `docs/`                                                            |
| `docs/components.md`, `docs/testing.md`, `docs/design-principles.md`, `llms.txt`, `llms-full.txt` | `npm run docs`                         | the catalogue, the doc comments, `docs/`, `stories/testing.mdx` and `stories/introduction.mdx` |

A unit test fails while a generated file differs from what its command produces.
