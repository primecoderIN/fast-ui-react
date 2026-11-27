# Changelog

All notable changes to `@primecoder/fast-ui` are written here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the package follows
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Before 1.0.0 a minor version may contain breaking
changes; each is marked **Breaking** with what to do instead.

## Unreleased

The work of phases 0 to 6 of the [roadmap](ROADMAP.md), which grows the package from its first components to a set
that covers what the other major React libraries offer. None of it is released yet: the version is still 0.1.0.

### Added

- **The guides in Storybook.** Every guide in `docs/` is a page under **Guides** in the Storybook sidebar, rendered from
  the same Markdown (links between guides work; links to other files open them on GitHub).
- **Form fields without react-hook-form.** `TextField`, `TextAreaField`, `SelectField`, `CheckboxField`,
  `SwitchField`, `RadioGroupField` and `PhoneField` in the main entry; the `Form*` twins stay in
  `@primecoder/fast-ui/forms`.
- **Inputs:** `Combobox`, `Autocomplete`, `MultiSelect`, `TagsInput`, `Slider`, `NumberField`, `ToggleButton`,
  `ToggleGroup`, `Rating`, `ColorPicker` (bare controls, each with a `Form*Field` where it is a form value).
- **Layout and navigation:** `Stack`, `Grid`, `Container`, `Separator`, `Link`, `Breadcrumbs`, `Accordion`,
  `Collapsible`, `ScrollArea`, `Toolbar`, `ContextMenu`, `Menubar`, `NavigationMenu`, `SideNav`, `AppShell`,
  `Stepper`; `Menu` gains submenus, checkbox items and radio groups.
- **Dates, files and data display:** `Calendar`, `DateRangePicker`, `FileUpload`, `Carousel`, `TreeView`,
  `TreeSelect`, `Kbd`, `CodeSnippet`, `DescriptionList`, `Timeline`.
- **Charts**, a new entry `@primecoder/fast-ui/charts` on `recharts` (an optional peer dependency): `LineChart`,
  `AreaChart`, `BarChart`, `DonutChart`, `GaugeChart` and `Sparkline`. New tokens `chart-1` to `chart-5`,
  `chart-grid` and `chart-axis`. Every chart gives its data as a table for screen readers.
- **Advanced components:** `CommandPalette`, `ResizablePanels`, `TransferList`, `Cascader`, `MentionsInput`, `Tour`,
  `FloatingActionButton`, `QRCode` (on `uqr`), and `RichTextEditor` in a new entry `@primecoder/fast-ui/editor`
  (TipTap packages as optional peer dependencies), with `FormRichTextField` in `@primecoder/fast-ui/editor-forms`.
- **Documentation:** 21 guides in `docs/` (including styling and customization, TypeScript, icons, testing,
  accessibility and internationalization), a generated component reference (`docs/components.md`), `llms.txt` and
  `llms-full.txt` for AI assistants, `AGENTS.md`, `CONTRIBUTING.md`, `SUPPORT.md`, this changelog, an MIT licence, and
  issue and pull request templates.
- Package metadata (`license`, `repository`, `bugs`, `homepage`, `keywords`).

### Changed

- **Inter ships inside the package** (`dist/fonts/`, variable WOFF2 per character set, with its licence), and
  `styles.css` and `foundation.css` carry the `@font-face` rules. An app no longer adds a font link or allows a
  font host in its Content-Security-Policy.
- `@base-ui/react` is a dependency, not a peer dependency: an app installs one package plus React.
- `engines` is replaced by `devEngines`: Node 24 is needed to develop the package, not to use it.
- The guides moved from one README to `docs/`, and the README is an overview.

### Fixed

- The date and time picker's day buttons are named with their weekday and number ("Saturday 24 October 2026")
  instead of only the number, which failed WCAG's label-in-name check.
- The README's advice on setting a font no longer claims that Hebrew keeps Arial when `font-family` is set.

## 0.1.0 - 2026-11-27

First commit of the design system: the tokens (colour, type, radius, shadows, dark theme, right to left, tenant
branding), the first components and patterns, the Storybook documentation with its accessibility tests, and the
MCP server for coding assistants.
