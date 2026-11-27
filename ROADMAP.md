# fast-ui roadmap

**Status:** planned, not started. Agreed on 27 November 2026.

**Scope:** fast-ui will get every component that other React libraries have and it lacks, from a comparison with 12 of
them (MUI, Fluent UI, Chakra UI, Ant Design, Mantine, Radix Themes, React Bootstrap, Carbon, React Spectrum S2,
HeroUI v3, shadcn/ui, PrimeReact). The package fixes found in the same review come first.

## In numbers

| | Count |
| --- | --- |
| New components | **57** |
| New fields bound to react-hook-form (`/forms` entry) | **14** |
| Existing form fields rebuilt on the new plain fields | 7 (their API does not change) |
| Existing component extended | 1 (`Menu`: submenus, checkbox items, link items) |
| Exports, today → after | about 40 → about 110 |

| Phase | What | Components | New form fields |
| --- | --- | --- | --- |
| 0 | Package fixes | 0 | 0 |
| 1 | Plain form fields | 7 | 0 (7 rebuilt) |
| 2 | Choice and number inputs | 10 | 8 |
| 3 | Layout and navigation | 16 | 0 |
| 4 | Dates, files and data display | 10 | 2 |
| 5 | Charts (new `/charts` entry) | 5 | 0 |
| 6 | Advanced components | 9 | 4 |
| | **Total** | **57** | **14** |

Sizes in the tables below: **S** is a small wrapper over a Base UI part or plain markup, **M** has real logic or several
parts, **L** has its own interaction model (keyboard, drag, virtual focus) and is the bulk of a phase's work. "Base UI"
names the `@base-ui/react` part (installed version: 1.9.0) that provides the behaviour; "own" means fast-ui writes it.

## Phase 0: package fixes

| # | Fix | Where | Why |
| --- | --- | --- | --- |
| 0.1 | Move `@base-ui/react` from `peerDependencies` to `dependencies` | `package.json`, README "Use it in an app" | Apps never import Base UI; only one type in the published `.d.ts` mentions it. The app then installs one package (plus React, which it has). |
| 0.2 | Ship Inter inside the package | `package.json` (devDependency `@fontsource-variable/inter`), the build copies its `.woff2` files to `dist/fonts/`, `@font-face` rules (with `unicode-range`, `font-display: swap`) in `styles.css` and `foundation.css`, README | Today the app must load Inter itself or it falls back to Arial (Roboto on Android). Self-hosting removes the Google Fonts `<link>`, works under `font-src 'self'`, and an app that sets another font with `createTheme` never downloads Inter. Ship Inter's licence (SIL OFL) with the files. |
| 0.3 | Replace `engines` with `devEngines` | `package.json` | `engines: node >=24` reaches consumers: npm warns on Node 20/22 and Yarn 1 refuses to install. The `dist/` code runs in the browser; Node 24 is needed only to develop the package. |
| 0.4 | Fix the README's font advice | README, "Theme, branding and tokens" | It says that setting `font-family` in `light`/`dark` keeps Arial for Hebrew. It does not: those rules (`:root:root:not([data-theme="dark"])`, specificity 0,3,0) beat `:root[dir="rtl"]` (0,2,0) just as `tokens` does. |
| 0.5 | Split each form field into a plain field and a bound wrapper | Phase 1 | So apps without react-hook-form have a text field, select, radio group and the rest. |

After phase 0 the setup is: `npm install @primecoder/fast-ui`, `import "@primecoder/fast-ui/styles.css"`, and
`<DesignSystemProvider>`.

## Phase 1: plain form fields (7)

Each one takes `value`/`onValueChange` (or `checked`/`onCheckedChange`) plus `label`, `hint`, `errorMessage`,
`successMessage`, `invalid`, `required`, `size`, `orientation`, and renders `FieldFrame`. It is exported from the main
entry. The existing `Form*Field` becomes a few lines of `Controller` that renders it, with the same props as today.
`DateTimePicker`/`FormDateTimeField` and `TreeSelect`/`FormTreeSelectField` already follow this pattern.

| Component | Built on | Size | Wrapped by (existing) |
| --- | --- | --- | --- |
| `TextField` (with password reveal and `acceptInput`) | Base UI `field` | S | `FormTextField` |
| `TextAreaField` | Base UI `field` | S | `FormTextAreaField` |
| `SelectField` | Base UI `select` | S | `FormSelectField` |
| `CheckboxField` | Base UI `checkbox`, `field` | S | `FormCheckboxField` |
| `SwitchField` | Base UI `switch`, `field` | S | `FormSwitchField` |
| `RadioGroupField` | Base UI `radio-group`, `radio` | S | `FormRadioGroupField` |
| `PhoneField` | Base UI `combobox`, `field` | M | `FormPhoneField` |

Also: `FieldFrame`'s doc comments stop calling `name` "the react-hook-form field name", since the plain fields use it
too.

## Phase 2: choice and number inputs (10 components, 8 form fields)

| Component | What it is | Built on | Size | Form field |
| --- | --- | --- | --- | --- |
| `Combobox` | A select you can type into to filter | Base UI `combobox` | M | `FormComboboxField` |
| `Autocomplete` | Free text with suggestions | Base UI `autocomplete` | M | `FormAutocompleteField` |
| `MultiSelect` | Pick several; chosen items shown as tags | Base UI `combobox` (multiple), `Tag` | L | `FormMultiSelectField` |
| `TagsInput` | Type values that become tags | own, on `Tag` | M | `FormTagsInputField` |
| `Slider` | One value or a range (two thumbs) | Base UI `slider` | M | `FormSliderField` |
| `NumberField` | Number with step buttons, min/max | Base UI `number-field` | S | `FormNumberField` |
| `ToggleButton` | A button that stays pressed | Base UI `toggle` | S | none |
| `ToggleGroup` | Toggle buttons, one or several pressed | Base UI `toggle-group` | S | none |
| `Rating` | Stars, read-only or input | own (radio-group semantics) | S | `FormRatingField` |
| `ColorPicker` | Colour area, hue slider, hex input, swatches | own, Base UI `slider` | L | `FormColorField` |

## Phase 3: layout and navigation (16 components, plus Menu)

Layout comes first because an app that imports `styles.css` has no Tailwind of its own: only the classes fast-ui's
components use are in that stylesheet, so today fast-ui gives such an app no way to lay out a page.

| Component | What it is | Built on | Size |
| --- | --- | --- | --- |
| `Stack` | Items in a row or column with a gap, alignment, wrap | own | S |
| `Grid` | Responsive columns | own | S |
| `Container` | Centred page width | own | S |
| `Separator` | Horizontal or vertical divider | Base UI `separator` | S |
| `Link` | Styled text link; takes the app's router link through `render` | own | S |
| `Breadcrumbs` | Path to the current page | own | S |
| `Accordion` | Sections that expand, one or several open | Base UI `accordion` | M |
| `Collapsible` | One section that expands | Base UI `collapsible` | S |
| `ScrollArea` | Scrollable region with styled scrollbars | Base UI `scroll-area` | S |
| `Toolbar` | A row of controls with arrow-key movement | Base UI `toolbar` | S |
| `ContextMenu` | Right-click menu, same items as `Menu` | Base UI `context-menu` | M |
| `Menubar` | Application menu bar (File, Edit, …) | Base UI `menubar` | M |
| `NavigationMenu` | Top navigation with dropdown panels | Base UI `navigation-menu` | M |
| `SideNav` | Side navigation: groups, nesting, active item, collapsed (icons only) mode | own, Base UI `collapsible`, `Link` | L |
| `AppShell` | Page frame: header, side navigation, main area; the side navigation becomes a drawer on small screens | own, `Drawer`, `SideNav` | L |
| `Stepper` | Steps of a wizard: done, current, to do, error | own | M |

`Menu` also gets submenus, checkbox items, link items and group labels. Base UI's menu supports all four.

## Phase 4: dates, files and data display (10 components, 2 form fields)

| Component | What it is | Built on | Size | Form field |
| --- | --- | --- | --- | --- |
| `Calendar` | Month grid shown inline: one date or a range | own, taken out of `DateTimePanel`, date-fns | M | none |
| `DateRangePicker` | Start and end date in one popup | own, `Calendar`, popover | L | `FormDateRangeField` |
| `FileUpload` | Button and drop zone, file list with progress and remove; type and size limits | own | L | `FormFileUploadField` |
| `List` | Rows with icon, text, secondary text, actions; optional selection | own | M | none |
| `TreeView` | Nested items: expand, collapse, select, full keyboard support | own | L | none |
| `DescriptionList` | Label and value pairs (a record's details) | own (`<dl>`) | S | none |
| `Timeline` | Events in order with time and status | own | S | none |
| `Carousel` | Slides with previous/next and position dots | own, CSS scroll-snap | M | none |
| `Kbd` | A keyboard key | own | S | none |
| `CodeSnippet` | Code or a command, with a copy button | own | S | none |

## Phase 5: charts (5 components, new entry `@primecoder/fast-ui/charts`)

A separate entry, like `/forms`, so an app that draws no charts never loads the chart library.

| Component | Built on | Size |
| --- | --- | --- |
| `LineChart` | Recharts (optional peer dependency) | M |
| `AreaChart` | Recharts | M |
| `BarChart` | Recharts | M |
| `DonutChart` | Recharts | M |
| `Sparkline` | Recharts | S |

Recharts draws SVG, which can read CSS variables, so these charts use the new chart tokens (below) and follow the
theme and tenant branding. `getChartPalette` stays as it is for libraries that draw to a canvas. Its own
comment notes that branding does not reach it.

## Phase 6: advanced components (9 components, 4 form fields)

| Component | What it is | Built on | Size | Form field |
| --- | --- | --- | --- | --- |
| `CommandPalette` | Search-and-run dialog (Ctrl/Cmd+K) | Base UI `dialog`, `autocomplete` | M | none |
| `ResizablePanels` | Panels with draggable, keyboard-operable dividers | own | L | none |
| `TransferList` | Move items between two lists | own, on `List` | M | `FormTransferListField` |
| `Cascader` | Select through several levels (country, then region, then city) | own | L | `FormCascaderField` |
| `MentionsInput` | Text area that suggests people after `@` | own, autocomplete popup | L | `FormMentionsField` |
| `RichTextEditor` | Formatted text: bold, lists, links, headings | TipTap (optional peers), new entry `@primecoder/fast-ui/editor` | L | `FormRichTextField` |
| `Tour` | Step-by-step guide pointing at parts of the page | own, popover, `scrim` token | M | none |
| `FloatingActionButton` | Main action fixed to a corner, optionally opening more actions | own, `Button`, `Menu` | S | none |
| `QRCode` | A QR code from text or a URL | a small QR-encoding library (to choose) | S | none |

## New design tokens

These go in `src/styles/tokens.css` (`npm run tokens` then updates `createTheme`'s types). Their values should come
from the Figma file where it defines them.

| Tokens | For | Why it's needed |
| --- | --- | --- |
| `font-family-mono` | `CodeSnippet`, `Kbd` | No monospace font token exists |
| `chart-1` … `chart-5`, `chart-grid`, `chart-axis` | Phase 5 charts | So SVG charts follow theme and branding (`chart-1` defaults to `var(--fast-primary)`) |
| `duration-fast`, `duration-normal`, `ease-standard` | `Accordion`, `Collapsible`, `Carousel`, `SideNav` collapse | No motion tokens exist; every animation also honours `prefers-reduced-motion` |
| `size-header`, `size-sidenav`, `size-sidenav-collapsed`, `container-max` | `AppShell`, `SideNav`, `Container` | Shared sizes that tenants may want to change |
| `z-sticky`, `z-fab` | `AppShell` header, `FloatingActionButton` | Fixed and sticky layers. Popups keep Base UI's portal order |

Everything else reuses existing tokens: `selected` for chosen rows, `scrim` for the tour, `primary-pale` for an active
drop zone, `tone-warning-solid` for rating stars, `line-strong` for scrollbars.

## Definition of done (every component)

From the README's "Develop" rules:

- A component file starts with `"use client"`. Pure helpers do not.
- Props follow the conventions: `value`/`onValueChange`, `checked`/`onCheckedChange`, `open`/`onOpenChange`,
  `aria-label`. No built-in text: every string arrives through props (`label`, `labels`).
- Styled with tokens only and direction-neutral classes (`ms-`, `pe-`, `start-`). It works in light, dark and right to
  left.
- A story in `stories/`, plus an `Interactions` story when it's interactive. It passes the accessibility check in all
  three runs (light, dark, right to left). Keyboard tests use `readingKeys()`.
- Unit tests in `tests/unit/` for any pure logic.
- Exported from `src/index.ts`, or from `src/forms.ts` or the new `charts`/`editor` entries.
- `npm run typecheck` and `npm test` pass. `npm run mcp:build` regenerates the MCP catalog. The README covers it.

## Releases

Each phase is one minor release, and every change is additive:

| Version | Contents |
| --- | --- |
| 0.2.0 | Phases 0 and 1 |
| 0.3.0 | Phase 2 |
| 0.4.0 | Phase 3 |
| 0.5.0 | Phase 4 |
| 0.6.0 | Phase 5 |
| 0.7.0 | Phase 6 |

## Decisions, with the default the plan assumes

1. **Charts:** Recharts in the `/charts` entry as an optional peer, the same choice shadcn/ui and Mantine made.
   The alternative is fast-ui's own SVG charts: no dependency, but much more work.
2. **Rich text:** TipTap in the `/editor` entry as optional peers.
3. **QR code:** a small encoder as a regular dependency. Bundlers drop it for apps that don't use `QRCode`.
4. **Names of the plain fields:** the `Form*Field` names without `Form` (`TextField`, `SelectField`, …).
5. **When to call it 1.0:** not decided. After phase 4 the core set is complete.

## Not in scope

Anything none of the 12 libraries' gaps called for: editable data grid, virtualised lists, event scheduler, image
gallery.
