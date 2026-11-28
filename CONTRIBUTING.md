# Contributing

Thank you for helping with `@primecoderin/fast-ui-react`. This page is how to set up, what a change must include and how
it is reviewed. Assistants: read [AGENTS.md](AGENTS.md). The architecture is in [docs/architecture.md](docs/architecture.md), and the planned work in the
[roadmap](ROADMAP.md).

## Set up

Developing the package needs **Node 24 or later** (`devEngines` in `package.json`). Apps that use the package do
not: what it ships runs in the browser, so `devEngines`, unlike `engines`, is not checked when an app installs it.

```bash
git clone https://github.com/primecoderIN/fast-ui-react.git
cd fast-ui-react
npm install
npx playwright install chromium   # the browser the story tests run in
npm run storybook                 # the documentation, on http://localhost:6006
```

## Commands

```bash
npm test                 # every test: unit, then every story light, dark and right to left
npm run test:unit        # the pure logic (theming, helpers) in Node, in about a second
npm run test:stories     # every story as authored (light, left to right), with the accessibility check
npm run test:a11y        # every story again in the dark theme and right to left
npm run lint             # Oxlint (type-aware, React, JSX-a11y, Vitest, Import)
npm run lint:fix         # auto-fix lint issues where safe
npm run format           # Prettier (including Tailwind CSS class sorting)
npm run format:check     # check formatting without writing files
npm run typecheck        # the library, the stories, the tests and the MCP server
npm run build            # dist/: one module per source file, types, styles.css, foundation.css, fonts
npm run mcp:build        # the MCP server (mcp/): its catalogue from the source, then the server
npm run docs             # docs/components.md, testing.md, design-principles.md, llms.txt, llms-full.txt
```

The full run sometimes loses its browser connection under heavy load; run it again. After adding a dependency, the
first story run can fail with "Vite unexpectedly reloaded a test"; run it again.

## What a change needs

A component or pattern is done when all of this is true:

- **It has a story** in `stories/`: a `Playground`, a story for each variant, size and state (disabled, loading,
  invalid), a `Keyboard` story, and for an interactive component an `Interactions` story that uses it.
  A story fails on an accessibility violation in any of its three runs (light, dark, right to left); a keyboard
  test presses `readingKeys().next` / `.previous` (`stories/keyboard.ts`), not a fixed arrow.
- **It follows the conventions** in [docs/conventions.md](docs/conventions.md): `value`/`onValueChange`,
  `checked`/`onCheckedChange`, `open`/`onOpenChange`, `aria-label` (never `ariaLabel`), and **no built-in text**:
  every string a user reads arrives through props.
- **Styles use tokens**, never colour values: `bg-primary`, `text-fg-secondary`. Logical utilities (`ps-*`, `ms-*`,
  `text-start`) so it mirrors in right to left. State is styled with data attributes (`data-checked:`,
  `data-disabled:`).
- **Optional props are declared `| undefined`**, so apps with `exactOptionalPropertyTypes` can pass `undefined`.
- **A component file starts with `"use client"`** when it renders or uses hooks or Base UI. A pure module (types,
  class strings, `createTheme`, value helpers) does not, so Next.js Server Components can import both. A catalogue
  test checks this. A component that takes no props goes in `TAKES_NO_PROPS` in `tests/unit/mcp.test.ts`.
- **It is exported** from `src/index.ts` (or `forms.ts`, `charts.ts`, `editor.ts`, `editor-forms.ts`): the package
  exports only what the entries export. Logic worth testing in isolation lives in a pure module with a test in
  `tests/unit/`.
- **A doc comment on the component and on each prop**: the catalogue, the MCP server, `docs/components.md` and
  `llms-full.txt` are generated from them.
- **Imports stay inside this package.** A component may import only from this package's `src/` and the
  dependencies in `package.json`. One that needs the app's translations, routing or data does not belong here.
  The main entry must never reach an optional package (`react-hook-form`, `recharts`, TipTap): put such a component
  behind its own entry.
- **Docs are updated**: the relevant page of `docs/`, `CHANGELOG.md` under "Unreleased", and `npm run docs`.

Stories import the design system as `@/design-system` (and `/forms`, `/charts`, `/editor`, `/editor-forms`), which
resolve to the source (`.storybook/vite.config.mjs`, `tsconfig.stories.json`); the MCP catalogue rewrites them to
the package name.

### Generated files

Do not edit `src/theme/token-names.ts` (from `tokens.css`, by `npm run tokens`), `src/styles/fonts.css` and
`src/styles/fonts/` (from `@fontsource-variable/inter`, by `npm run fonts`), `mcp/catalog.json`, `docs/components.md`,
`docs/testing.md` and `docs/design-principles.md` (from `stories/testing.mdx` and `stories/introduction.mdx`),
`llms.txt` or `llms-full.txt`. Change their source and run the command; a unit test fails while a file differs from
its source.

## Documenting a change

A component's documentation is generated and written in these places; a change is not done until each is current:

1. **Doc comments** on the component and its props. They become the props table in
   [docs/components.md](docs/components.md) and in the MCP server, so write them for a reader who has not seen the code.
2. **Stories** in `stories/`: what the Storybook shows, and what `docs/components.md` lists under "Tested examples".
3. **The guide** that covers its area in `docs/` (for example `forms.md` for a form field), when it adds a concept a
   reader must know. A new guide goes in `DOC_TOPICS` (`scripts/generate-mcp-catalog.mjs`), `GUIDES`
   (`scripts/generate-docs.mjs`), the README's table, and Storybook: a page `stories/guides/<name>.mdx` (copy an
   existing one; it renders `docs/<name>.md`) and its title in the `storySort` order in `.storybook/preview.tsx`.
4. **`CHANGELOG.md`**, under "Unreleased", for anything a user would notice.
5. **`npm run docs`**, which regenerates the reference and `llms.txt` / `llms-full.txt`. A unit test fails while they
   are stale, or while a relative link or anchor is broken.

Write plainly and say what is not covered; see [docs/accessibility.md](docs/accessibility.md) for the tone.

## AI-assisted contributions

Using an assistant is fine; the author is responsible for the change. Read and understand every line you submit,
run the checks yourself, and say in the pull request which parts an assistant wrote. Do not submit output you have
not run, and do not paste an assistant's claims into the description as facts: state what you tested. A pull request
that the author cannot explain will be closed. [AGENTS.md](AGENTS.md) is the guide for the assistant itself.

## How to get a pull request accepted

- Open an issue first for a new component, a new entry, a new dependency or a breaking change, so the design is agreed
  before the work.
- Keep it small and focused: a pull request that does one thing is reviewed quickly.
- Show it: a screenshot or the story, in light and dark and right to left, for anything visual.
- Make the checks pass, and explain any that you could not run.

## Commits and pull requests

- **One logical change per commit**, with a subject in the imperative ("Add DateInput", "Fix Calendar focus order",
  under about 70 characters) and a body that says why. The roadmap's phases are one commit each.
- Branch from `master`, keep the pull request to one topic, and fill in the template: what changed, how it was
  checked, and a note for anything that breaks an existing app.
- Run `npm run typecheck` and `npm test` before you open it.
- A **breaking change** (a removed or renamed export, prop or token, a changed default) is marked in the changelog
  and needs a maintainer's agreement first: open an issue.

## Reporting problems and asking for components

Use the issue templates. For a bug, give the component, the smallest example that shows it, the package, React and
browser versions, and what you expected. For a component, say what other libraries call it and what it must do.
An accessibility defect is a bug.

## Releases

Maintainers publish: see [docs/releasing.md](docs/releasing.md).

## Licence

By contributing you agree that your contribution is licensed under the [MIT licence](LICENSE).
