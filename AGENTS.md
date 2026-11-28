# Agent guide

For AI coding agents working on this repository (Claude Code, Cursor, Copilot, Codex ...). Humans: read
[CONTRIBUTING.md](CONTRIBUTING.md), which this summarises. To use the package in an app, read
[llms.txt](llms.txt) instead.

## What this is

`@primecoderin/fast-ui-react`: a React 19 design system on Base UI and Tailwind CSS 4. ESM only. Five entries (`.`,
`./forms`, `./charts`, `./editor`, `./editor-forms`) built from `src/index.ts`, `forms.ts`, `charts.ts`, `editor.ts`
and `editor-forms.ts`. Structure and build: [docs/architecture.md](docs/architecture.md).

## Commands

```bash
npm run lint           # Oxlint (type-aware, React, JSX-a11y, Vitest, Import)
npm run format:check   # Prettier (with Tailwind CSS class sorting); `npm run format` writes
npm run typecheck      # library, stories, tests, MCP server
npm run test:unit      # Node tests, about a second (runs mcp:build first)
npm test               # unit, then every story light, dark and right to left (minutes; needs Chromium)
npm run build          # dist/
npm run docs           # regenerate docs/components.md, docs/testing.md, docs/design-principles.md, llms.txt, llms-full.txt
```

Run `npm run format:check`, `npm run lint`, `npm run typecheck`, and `npm run test:unit` before finishing; run
`npm run docs` after changing a component's props or doc comments or a guide, and `npm test` after changing a component
or a story.

## Rules for a component

- **No text of its own.** Every string a user reads arrives through props; a few `ENGLISH_*_LABELS` defaults exist for
  pickers and toasts and are the exception, not the pattern.
- **Props:** `value` / `onValueChange`, `checked` / `onCheckedChange`, `open` / `onOpenChange`, `aria-label` (never
  `ariaLabel`). Declare optional props `| undefined` (apps use `exactOptionalPropertyTypes`).
- **Styling:** tokens (`bg-primary`, `text-fg-secondary`), never colour values or Tailwind's own palette; logical
  utilities (`ps-*`, `ms-*`, `text-start`) so right to left works; CVA for variants and `cn()` to merge a caller's
  `className` last; state through data attributes.
- **`"use client"`** on every file that renders or uses hooks or Base UI; not on pure modules. A component with no
  props goes in `TAKES_NO_PROPS` in `tests/unit/mcp.test.ts`.
- **Entries:** export from the right entry only. The main entry must never reach `react-hook-form`, `recharts` or
  TipTap (`tests/unit/entries.test.ts` checks).
- **Doc comments** on the component and every prop: the reference and the MCP catalogue are generated from them.
- **A story file** in `stories/` with a `Playground`, a story per variant and state, a `Keyboard` story and, if it is
  interactive, an `Interactions` story. Stories import `@/design-system` (and `/forms`, `/charts`, `/editor`,
  `/editor-forms`). Every story is run light, dark and right to left with an axe check.

## Generated files: never edit by hand

`src/theme/token-names.ts` (`npm run tokens`), `src/styles/fonts.css` and `src/styles/fonts/` (`npm run fonts`),
`mcp/catalog.json` (`npm run mcp:build`), and `docs/components.md`, `docs/testing.md`, `docs/design-principles.md`,
`llms.txt`, `llms-full.txt` (`npm run docs`). `docs/testing.md` and `docs/design-principles.md` come from
`stories/testing.mdx` and `stories/introduction.mdx`: edit those.

## Documentation

Guides are `docs/*.md`; each starts with a `# Title` line (the MCP server reads them: see `DOC_TOPICS` in
`scripts/generate-mcp-catalog.mjs`, and `GUIDES` in `scripts/generate-docs.mjs` for `llms.txt`). A new guide goes in
both lists, in the README's table and in Storybook (`stories/guides/<name>.mdx`, which renders the Markdown, and the
`storySort` order in `.storybook/preview.tsx`). `tests/unit/docs.test.ts` fails on a stale generated file, a broken link
or anchor, or a guide without its Storybook page. Add a `CHANGELOG.md` entry under "Unreleased" for anything a user would notice.

## Pitfalls

- The full test run sometimes loses its browser connection under load (a story fails once, passes alone): rerun.
- After adding a dependency, the first story run can fail with "Vite unexpectedly reloaded a test": rerun, and add it
  to `optimizeDeps.include` in `.storybook/vite.config.mjs` if it recurs.
- Do not claim what you have not checked. Documentation states limits plainly (see
  [docs/accessibility.md](docs/accessibility.md)); keep it that way.

## Git

One logical change per commit, on the branch the maintainers name; an imperative subject under about 70 characters and
a body that says why. Do not commit `.env` files or credentials, and do not change global git configuration. Push only
when asked. `SECURITY.md` and `CODE_OF_CONDUCT.md` are deliberately absent until a contact is chosen (see
[ROADMAP.md](ROADMAP.md)): do not add them, or any email address, on your own.
