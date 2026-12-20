# fast-ui roadmap

**Status:** phases 0 to 8 done; documentation overhauled (pending items in its section below); phase 9 planned (from a second comparison, below); phase 10 optional. Agreed on
27 November 2026. One commit per phase, on `master`.

**Scope:** fast-ui will get every component that other React libraries have and it lacks, from a comparison with 12 of
them (MUI, Fluent UI, Chakra UI, Ant Design, Mantine, Radix Themes, React Bootstrap, Carbon, React Spectrum S2,
HeroUI v3, shadcn/ui, PrimeReact). The package fixes found in the same review come first.

A second comparison, made after phase 6 (27 November 2026) from each library's own component list, put fast-ui at 128
exports against about 175 for Mantine, about 115 for Chakra UI, 78 for PrimeReact, 73 for Ant Design, about 72 for
HeroUI, 67 for React Spectrum, about 60 for Material UI (and MUI X on top), 58 for shadcn/ui, 56 for Radix Themes,
about 50 for Fluent UI, 41 for Carbon and about 25 for React Bootstrap. It found what phases 7 to 9 add. Names are
from the libraries' sites; how their components behave was not tested.

## In numbers

|                                                      | Count                                                                                                |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| New components                                       | **78** done, 9 planned (phase 9)                                                                     |
| New React hooks (`/hooks` entry)                     | **28** new + `useAppToast` (29 total) done                                                           |
| New fields bound to react-hook-form (`/forms` entry) | **20** done, 0 planned                                                                               |
| Existing form fields rebuilt on the new plain fields | 7 (their API does not change)                                                                        |
| Existing components extended                         | 2 (`Menu`: submenus/checkbox/radio/link items; `ProgressBar`: `value`)                               |
| Exports                                              | about 40 at the start; 128 after phase 6; 145 components after phase 7; 163 components after phase 8 |

| Phase | What                          | Components   | New form fields | Status         |
| ----- | ----------------------------- | ------------ | --------------- | -------------- |
| 0     | Package fixes                 | 0            | 0               | Done           |
| 1     | Plain form fields             | 7            | 0 (7 rebuilt)   | Done           |
| 2     | Choice and number inputs      | 10           | 8               | Done           |
| 3     | Layout and navigation         | 16           | 0               | Done           |
| 4     | Dates, files and data display | 10           | 2               | Done           |
| 5     | Charts (new `/charts` entry)  | 6            | 0               | Done           |
| 6     | Advanced components           | 9            | 4               | Done           |
| 7     | Feedback and display          | 10           | 0               | Done           |
| 8     | Inputs                        | 10           | 6               | Done           |
| Hooks | Utility hooks (`/hooks`)      | 0 (29 hooks) | 0               | Done           |
| 9     | Layout, navigation and charts | 9            | 0               | Planned        |
| 10    | Large components (optional)   | 4            | 0               | Only if needed |
|       | **Total, phases 0 to 9**      | **87**       | **20**          |                |

Sizes in the tables below: **S** is a small wrapper over a Base UI part or plain markup, **M** has real logic or several
parts, **L** has its own interaction model (keyboard, drag, virtual focus) and is the bulk of a phase's work. "Base UI"
names the `@base-ui/react` part (installed version: 1.9.0) that provides the behaviour; "own" means fast-ui writes it.

## Phase 0: package fixes (done)

How 0.2 was done: `scripts/generate-fonts.mjs` (`npm run fonts`, run by the build) copies the variable Inter files and
licence from the `@fontsource-variable/inter` devDependency into `src/styles/fonts/` and writes `src/styles/fonts.css`;
`foundation.css` imports it, and `scripts/copy-styles.mjs` copies both to `dist/`. Storybook now loads the font the
same way (its Google Fonts `preview-head.html` is gone). Checked in Chromium against the built `dist/styles.css`:
English downloads only the Latin file (47 KB), Russian the Cyrillic one, and right to left (Hebrew) none, drawn in
Arial.

| #   | Fix                                                             | Where                                                                                                                                                                                                                           | Why                                                                                                                                                                                                                                                                                           |
| --- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.1 | Move `@base-ui/react` from `peerDependencies` to `dependencies` | `package.json`, README "Use it in an app"                                                                                                                                                                                       | Apps never import Base UI; only one type in the published `.d.ts` mentions it. The app then installs one package (plus React, which it has).                                                                                                                                                  |
| 0.2 | Ship Inter inside the package                                   | `package.json` (devDependency `@fontsource-variable/inter`), the build copies its `.woff2` files to `dist/fonts/`, `@font-face` rules (with `unicode-range`, `font-display: swap`) in `styles.css` and `foundation.css`, README | Today the app must load Inter itself or it falls back to Arial (Roboto on Android). Self-hosting removes the Google Fonts `<link>`, works under `font-src 'self'`, and an app that sets another font with `createTheme` never downloads Inter. Ship Inter's licence (SIL OFL) with the files. |
| 0.3 | Replace `engines` with `devEngines`                             | `package.json`                                                                                                                                                                                                                  | `engines: node >=24` reaches consumers: npm warns on Node 20/22 and Yarn 1 refuses to install. The `dist/` code runs in the browser; Node 24 is needed only to develop the package.                                                                                                           |
| 0.4 | Fix the README's font advice                                    | README, "Theme, branding and tokens"                                                                                                                                                                                            | It says that setting `font-family` in `light`/`dark` keeps Arial for Hebrew. It does not: those rules (`:root:root:not([data-theme="dark"])`, specificity 0,3,0) beat `:root[dir="rtl"]` (0,2,0) just as `tokens` does.                                                                       |
| 0.5 | Split each form field into a plain field and a bound wrapper    | Phase 1                                                                                                                                                                                                                         | So apps without react-hook-form have a text field, select, radio group and the rest.                                                                                                                                                                                                          |

After phase 0 the setup is: `npm install @primecoderin/fast-ui-react`, `import "@primecoderin/fast-ui-react/styles.css"`, and
`<DesignSystemProvider>`.

## Phase 1: plain form fields (7) (done)

How it was done: each plain field is its own file (`TextField.tsx`, ..., `PhoneField/PhoneField.tsx`) and the
`Form*` field became a `Controller` that renders it and takes `value`, `errorMessage`, `invalid`, `onBlur` and
`inputRef` from react-hook-form, so the `Form*` props and behaviour are unchanged. The optional props of the plain
fields are declared `| undefined`, so `errorMessage={errors.name?.message}` compiles in an app with
`exactOptionalPropertyTypes`. `FieldFrame`'s `name`, `touched` and `dirty` became optional (Base UI tracks them
itself without a form library). Two guards were added: `tests/unit/entries.test.ts` fails if the main entry
reaches react-hook-form, and `mcp.test.ts` now lists `MenuSeparator` as the one component that takes no props
(it was failing before phase 1) and checks each export against the entry that exports it.

Each one takes `value`/`onValueChange` (or `checked`/`onCheckedChange`) plus `label`, `hint`, `errorMessage`,
`successMessage`, `invalid`, `required`, `size`, `orientation`, and renders `FieldFrame`. It is exported from the main
entry. The existing `Form*Field` becomes a few lines of `Controller` that renders it, with the same props as today.
`DateTimePicker`/`FormDateTimeField` and `TreeSelect`/`FormTreeSelectField` already follow this pattern.

| Component                                            | Built on                       | Size | Wrapped by (existing) |
| ---------------------------------------------------- | ------------------------------ | ---- | --------------------- |
| `TextField` (with password reveal and `acceptInput`) | Base UI `field`                | S    | `FormTextField`       |
| `TextAreaField`                                      | Base UI `field`                | S    | `FormTextAreaField`   |
| `SelectField`                                        | Base UI `select`               | S    | `FormSelectField`     |
| `CheckboxField`                                      | Base UI `checkbox`, `field`    | S    | `FormCheckboxField`   |
| `SwitchField`                                        | Base UI `switch`, `field`      | S    | `FormSwitchField`     |
| `RadioGroupField`                                    | Base UI `radio-group`, `radio` | S    | `FormRadioGroupField` |
| `PhoneField`                                         | Base UI `combobox`, `field`    | M    | `FormPhoneField`      |

Also: `FieldFrame`'s doc comments stop calling `name` "the react-hook-form field name", since the plain fields use it
too.

## Phase 2: choice and number inputs (10 components, 8 form fields) (done)

How it was done, and where it differs from the table: the ten are bare controls (the box alone, as `TreeSelect` and
`DateTimePicker` are), not labelled fields like the phase 1 ones; a bare control goes in `FieldFrame` for a label,
and each `Form*Field` does that. `FormSliderField` takes a number or an array (a range), so there is no separate
range field. `Combobox`, `MultiSelect` and `Autocomplete` share `ComboboxPopup`; `TagsInput`, `Rating` and the
colour picker's area are written here (a native radio group, an input of chips, a pointer-and-keyboard area).
`useFieldIds` ties the label, message and hint ids of the controls Base UI's Field does not describe. The colour
maths is in `color-value.ts` with unit tests. A list that is empty with no "no matches" text is hidden (Base UI
otherwise draws an empty box).

| Component      | What it is                                   | Built on                             | Size | Form field              |
| -------------- | -------------------------------------------- | ------------------------------------ | ---- | ----------------------- |
| `Combobox`     | A select you can type into to filter         | Base UI `combobox`                   | M    | `FormComboboxField`     |
| `Autocomplete` | Free text with suggestions                   | Base UI `autocomplete`               | M    | `FormAutocompleteField` |
| `MultiSelect`  | Pick several; chosen items shown as tags     | Base UI `combobox` (multiple), `Tag` | L    | `FormMultiSelectField`  |
| `TagsInput`    | Type values that become tags                 | own, on `Tag`                        | M    | `FormTagsInputField`    |
| `Slider`       | One value or a range (two thumbs)            | Base UI `slider`                     | M    | `FormSliderField`       |
| `NumberField`  | Number with step buttons, min/max            | Base UI `number-field`               | S    | `FormNumberField`       |
| `ToggleButton` | A button that stays pressed                  | Base UI `toggle`                     | S    | none                    |
| `ToggleGroup`  | Toggle buttons, one or several pressed       | Base UI `toggle-group`               | S    | none                    |
| `Rating`       | Stars, read-only or input                    | own (radio-group semantics)          | S    | `FormRatingField`       |
| `ColorPicker`  | Colour area, hue slider, hex input, swatches | own, Base UI `slider`                | L    | `FormColorField`        |

## Phase 3: layout and navigation (16 components, plus Menu) (done)

How it was done, and where it differs from the table: `Menu` gained `MenuSubmenu`, `MenuCheckboxItem`,
`MenuLinkItem` and `MenuGroup`; `ContextMenu` and `Menubar` reuse its popup. The layout tokens added are
`size-header`, `size-sidenav`, `size-sidenav-collapsed`, `container-max` and `z-sticky`; the motion tokens the plan
listed were not added (the code keeps the `duration-150`/`ease-standard` convention). Base UI 1.9's accordion has no
arrow-key navigation, so `Accordion` adds it. Not covered by an automated test: AppShell's narrow-screen drawer (the
test browser's viewport is above the `md` breakpoint), the pointer drag of the colour area, and scrolling a
`ScrollArea` by key (user-event does not perform the browser's default scroll).

Layout comes first because an app that imports `styles.css` has no Tailwind of its own: only the classes fast-ui's
components use are in that stylesheet, so today fast-ui gives such an app no way to lay out a page.

| Component        | What it is                                                                                            | Built on                           | Size |
| ---------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------- | ---- |
| `Stack`          | Items in a row or column with a gap, alignment, wrap                                                  | own                                | S    |
| `Grid`           | Responsive columns                                                                                    | own                                | S    |
| `Container`      | Centred page width                                                                                    | own                                | S    |
| `Separator`      | Horizontal or vertical divider                                                                        | Base UI `separator`                | S    |
| `Link`           | Styled text link; takes the app's router link through `render`                                        | own                                | S    |
| `Breadcrumbs`    | Path to the current page                                                                              | own                                | S    |
| `Accordion`      | Sections that expand, one or several open                                                             | Base UI `accordion`                | M    |
| `Collapsible`    | One section that expands                                                                              | Base UI `collapsible`              | S    |
| `ScrollArea`     | Scrollable region with styled scrollbars                                                              | Base UI `scroll-area`              | S    |
| `Toolbar`        | A row of controls with arrow-key movement                                                             | Base UI `toolbar`                  | S    |
| `ContextMenu`    | Right-click menu, same items as `Menu`                                                                | Base UI `context-menu`             | M    |
| `Menubar`        | Application menu bar (File, Edit, …)                                                                  | Base UI `menubar`                  | M    |
| `NavigationMenu` | Top navigation with dropdown panels                                                                   | Base UI `navigation-menu`          | M    |
| `SideNav`        | Side navigation: groups, nesting, active item, collapsed (icons only) mode                            | own, Base UI `collapsible`, `Link` | L    |
| `AppShell`       | Page frame: header, side navigation, main area; the side navigation becomes a drawer on small screens | own, `Drawer`, `SideNav`           | L    |
| `Stepper`        | Steps of a wizard: done, current, to do, error                                                        | own                                | M    |

`Menu` also gets submenus, checkbox items, link items and group labels. Base UI's menu supports all four.

## Phase 4: dates, files and data display (10 components, 2 form fields) (done)

How it was done, and where it differs from the table: `Calendar` reuses the date helpers of `DateTimePicker`
(`picker-values.ts`) instead of being cut out of `DateTimePanel`, which is untouched. The token `font-family-mono`
(`Kbd`, `CodeSnippet`) was added. `FileUpload` never sends files: the app reports progress and errors by file
(`statuses`) and words what was refused (`onReject`). A finding about the existing date picker, since fixed: its day buttons were named "Saturday, October 24th, 2026"
while showing "24", which fails WCAG's label-in-name check. `DateTimePanel` now uses `dayLabel` too ("Saturday 24
October 2026"), and the `OpenPanel` story leaves the panel open so the check reads it.

## Phase 5: charts (6 components, new entry `@primecoderin/fast-ui-react/charts`) (done)

How it was done, and where it differs from the table: Recharts 3 (confirmed by the user) is a dev dependency and an
optional peer; the `/charts` entry is wired through `package.json` exports, the Vite build, the Storybook and
TypeScript aliases (`@/design-system/charts`), the MCP generator (three entries now) and the entry tests, which
fail if the main or forms entry ever reaches `recharts`. `GaugeChart` (added at the user's request) and `Sparkline` are plain SVG, not
Recharts: a gauge is one value in a range, which is a `role="meter"`, and a sparkline goes in every row of a table; both
have their maths in pure, tested modules. The chart tokens are `chart-1` to `chart-5`,
`chart-grid` and `chart-axis`; `chart-1` is `primary-large`, so branding reaches the charts. Each chart hides its
plot from assistive technology and gives the data as a table. The plot is always left to right. Not covered by an
automated test: how the charts look at other widths, and the real tooltip on touch.

A separate entry, like `/forms`, so an app that draws no charts never loads the chart library.

| Component    | Built on                            | Size |
| ------------ | ----------------------------------- | ---- |
| `LineChart`  | Recharts (optional peer dependency) | M    |
| `AreaChart`  | Recharts                            | M    |
| `BarChart`   | Recharts                            | M    |
| `DonutChart` | Recharts                            | M    |
| `Sparkline`  | Recharts                            | S    |

Recharts draws SVG, which can read CSS variables, so these charts use the new chart tokens (below) and follow the
theme and tenant branding. `getChartPalette` stays as it is for libraries that draw to a canvas. Its own
comment notes that branding does not reach it.

## Phase 6: advanced components (9 components, 4 form fields) (done)

How it was done, and where it differs from the table: the user confirmed the defaults (TipTap for the editor, a small
encoder for QR codes). `uqr` (MIT, 79 kB, pure ESM) is a regular dependency of `QRCode`; the TipTap packages are dev
dependencies and optional peers. The editor needed **two** entries, not one: `/editor` (`RichTextEditor`, needs
TipTap) and `/editor-forms` (`FormRichTextField`, needs TipTap and react-hook-form), because a bundler resolves
every import of a module it reaches, so a single entry would have made an app that wants the editor install
react-hook-form too. The entry tests now check all five entries against every optional package. `MentionsInput`
is a textbox with `aria-autocomplete` and `aria-activedescendant` (a text area may not take the combobox role).
`CheckboxBox` gained `aria-labelledby`, because inside a field Base UI names every checkbox after the field's label.
`Tour` is controlled (the app keeps the step) and a click outside does not end it. Storybook's `optimizeDeps.include`
lists the optional packages so a cold test run does not re-optimise and drop the browser. Not covered by an
automated test: the editor's keyboard shortcuts (Ctrl or Cmd with B, I, K, Z), the tour's ring while the page
scrolls, and a real touch drag on `ResizablePanels` (the pointer drag is tested with synthetic events).

| Component              | What it is                                                      | Built on                                                                | Size | Form field              |
| ---------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------- | ---- | ----------------------- |
| `CommandPalette`       | Search-and-run dialog (Ctrl/Cmd+K)                              | Base UI `dialog`, `autocomplete`                                        | M    | none                    |
| `ResizablePanels`      | Panels with draggable, keyboard-operable dividers               | own                                                                     | L    | none                    |
| `TransferList`         | Move items between two lists                                    | own, on `List`                                                          | M    | `FormTransferListField` |
| `Cascader`             | Select through several levels (country, then region, then city) | own                                                                     | L    | `FormCascaderField`     |
| `MentionsInput`        | Text area that suggests people after `@`                        | own, autocomplete popup                                                 | L    | `FormMentionsField`     |
| `RichTextEditor`       | Formatted text: bold, lists, links, headings                    | TipTap (optional peers), new entry `@primecoderin/fast-ui-react/editor` | L    | `FormRichTextField`     |
| `Tour`                 | Step-by-step guide pointing at parts of the page                | own, popover, `scrim` token                                             | M    | none                    |
| `FloatingActionButton` | Main action fixed to a corner, optionally opening more actions  | own, `Button`, `Menu`                                                   | S    | none                    |
| `QRCode`               | A QR code from text or a URL                                    | a small QR-encoding library (to choose)                                 | S    | none                    |

## Phase 7: feedback and display (10 new components) (done)

How it was done: all 10 new components (17 exported React components counting the `Table` subcomponents) and the
determinate `ProgressBar` extension ship from the main entry with zero new runtime dependencies. `ProgressBar` and
`ProgressCircle` share a pure, unit-tested math module (`progress-math.ts`) and pass `aria-valuetext` directly so Base
UI's English indeterminate text never leaks. `Table` exports `Table`, `TableHead`, `TableBody`, `TableFooter`,
`TableRow`, `TableHeaderCell`, `TableCell` and `TableCaption` (`dense`, `striped`, `selected`). `Popconfirm` places
initial focus on Cancel so accidental Enter never confirms a destructive action, and keeps the bubble busy while an
async `onConfirm` promise settles. `LoadingOverlay` uses React 19's boolean `inert` attribute on the covered subtree
alongside `aria-busy` on the container. `NotificationList` keeps keyboard focus on the next row's control (or
`emptyFocusRef`) after dismissing or marking read. Every component carries stories tested in light, dark, RTL (with
axe) and SSR/hydration.

What other libraries have here and fast-ui did not. `ProgressBar` only slid (no value), so a determinate bar and a ring
were the first gap; the rest are the plain pieces nearly every library has.

| #    | Component                   | What it is                                                                                                                                                                     | Built on                    | Size |
| ---- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- | ---- |
| 7.1  | `ProgressBar` gains `value` | A determinate bar: with a `value` (0 to `max`) it fills, with a label and optional text; without one it slides as now. Extends an existing component                           | Base UI `progress`          | S    |
| 7.2  | `ProgressCircle`            | A ring that fills, or spins when the value is unknown; the value or a label in the middle                                                                                      | Base UI `progress`, own SVG | S    |
| 7.3  | `Table`                     | A plain semantic table (`Table`, `TableHead`, `TableBody`, `TableRow`, `TableCell`, `TableCaption`) with the design system's look; `DataTable` stays for sorting and selection | own                         | S    |
| 7.4  | `Image`                     | An image with a fallback (a glyph or initials) while it loads or fails, and an optional aspect ratio                                                                           | own                         | S    |
| 7.5  | `AspectRatio`               | Holds a box to a ratio (16:9, 1:1) for an image, a video or a map                                                                                                              | own                         | S    |
| 7.6  | `AvatarGroup`               | Overlapping avatars with a "+3" count when there are more than `max`                                                                                                           | `Avatar`                    | S    |
| 7.7  | `Indicator`                 | A dot, a count or a status mark on a corner of any element (an avatar, a button)                                                                                               | own                         | S    |
| 7.8  | `Popconfirm`                | A small bubble beside a button that asks "Delete this?" with a confirm and a cancel, instead of a full dialog                                                                  | Base UI `popover`           | M    |
| 7.9  | `Result`                    | A full-page outcome: a large glyph, a title, a line of text and actions (success, error, not found, no access)                                                                 | own                         | S    |
| 7.10 | `LoadingOverlay`            | A veil with a spinner over one region, which keeps the region from being used while it loads                                                                                   | own                         | S    |
| 7.11 | `NotificationList`          | A list of persistent notifications (an inbox): read and unread, a time, an action, a button that dismisses; `Toast` stays for the passing kind                                 | `List`                      | M    |

## Phase 8: inputs (10 new components, 6 form fields) (done)

How it was done: all 10 input families (12 main-entry components: `DateInput`, `TimeInput`, `MonthPicker`,
`YearPicker`, `Chip`, `ChipGroup`, `CheckboxGroupField`, `CardChoice`, `ButtonGroup`, `SplitButton`,
`MaskedTextField`, `EditableText`) and all 6 `/forms` bindings (`FormDateInputField`, `FormTimeInputField`,
`FormChipGroupField`, `FormCheckboxGroupField`, `FormCardChoiceField`, `FormMaskedField`) shipped with zero new
runtime dependencies. Pure, server-safe helper modules (`mask-engine.ts`, `decade.ts`, `date-segments.ts`,
`time-segments.ts`) carry unit tests. `DateInput` and `TimeInput` keep numeric segments left-to-right inside `<bdi
dir="ltr">` spinbutton groups with auto-advancing digit entry, paste parsing, and Base UI `Popover` pickers
(`Calendar` and `TimeSliders`), always storing `"yyyy-MM-dd"` and 24-hour `"HH:mm"` / `"HH:mm:ss"`. `MonthPicker` and
`YearPicker` use `useSyncExternalStore` for hydration-safe current-date highlighting and RTL-mirrored roving focus.
Every component and form field carries stories tested in light, dark, RTL (with axe) and SSR/hydration.

| #    | Component              | What it is                                                                                                                             | Built on                                | Size | Form field               |
| ---- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ---- | ------------------------ |
| 8.1  | `DateInput`            | A date you can type: day, month and year as parts with the keyboard, plus the calendar button; the same value text as `DateTimePicker` | `Calendar`, own mask                    | L    | `FormDateInputField`     |
| 8.2  | `TimeInput`            | A time you can type, in 12 or 24 hours, with the sliders as an option                                                                  | own mask                                | M    | `FormTimeInputField`     |
| 8.3  | `MonthPicker`          | A grid of months for a year, for a billing month or a report period                                                                    | `Calendar` helpers                      | M    | none                     |
| 8.4  | `YearPicker`           | A grid of years, in decades                                                                                                            | `Calendar` helpers                      | S    | none                     |
| 8.5  | `Chip` and `ChipGroup` | A selectable pill, one or several chosen; filters and tags                                                                             | Base UI `toggle-group`                  | S    | `FormChipGroupField`     |
| 8.6  | `CheckboxGroupField`   | Several checkboxes under one label, the value an array                                                                                 | Base UI `checkbox-group`                | S    | `FormCheckboxGroupField` |
| 8.7  | `CardChoice`           | Radio or checkbox options drawn as cards, with a title and a description: plans, shipping methods                                      | Base UI `radio-group`, `checkbox-group` | M    | `FormCardChoiceField`    |
| 8.8  | `ButtonGroup`          | Buttons joined in a row, and a split button: an action and a menu of others                                                            | `Button`, `Menu`                        | S    | none                     |
| 8.9  | `MaskedTextField`      | A text input with a pattern (card number, postcode, a custom mask); the mask engine is a pure, tested module                           | own                                     | M    | `FormMaskedField`        |
| 8.10 | `EditableText`         | Text that becomes an input when clicked, confirmed with Enter or a blur                                                                | own                                     | M    | none                     |

The mask engine is written here, not a dependency.

## Phase 9: layout, navigation and charts (9 components, planned)

| #   | Component          | What it is                                                                                                | Built on                   | Size |
| --- | ------------------ | --------------------------------------------------------------------------------------------------------- | -------------------------- | ---- |
| 9.1 | `Center`           | Centres its child, horizontally, vertically or both                                                       | own                        | S    |
| 9.2 | `Spacer`           | Takes the room left in a row or column, pushing what follows to the end                                   | own                        | S    |
| 9.3 | `Masonry`          | Columns of cards of different heights, filled in order (CSS columns)                                      | own                        | S    |
| 9.4 | `Navbar`           | The top bar of a site: a logo, links or a `NavigationMenu`, actions, and a menu button on a narrow screen | `NavigationMenu`, `Drawer` | M    |
| 9.5 | `BottomNavigation` | Three to five destinations along the bottom edge of a phone                                               | `Tabs`                     | S    |
| 9.6 | `ScatterChart`     | Points on two axes, optionally sized or coloured by a third value                                         | Recharts                   | M    |
| 9.7 | `RadarChart`       | Several measures of one or two things on a web of axes                                                    | Recharts                   | M    |
| 9.8 | `ComposedChart`    | Lines and bars (and areas) on the same axes: revenue as bars, margin as a line                            | Recharts                   | M    |
| 9.9 | `HeatmapChart`     | A grid of cells coloured by value, for a week by hour; a plain SVG, with the scale from the chart tokens  | own                        | M    |

`Flex` and `Box` are not on the list: `Stack` already is a flex row or column, and a `div` with a class is a box.
Funnel and treemap charts are the next two if asked for (Recharts has both).

## Phase 10: large components (optional, only if an app needs them)

Each of these is a project of its own and would get its own plan before any code.

| Component                   | What it is                                                                               | Who has it                                               |
| --------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `Scheduler`                 | An event calendar: day, week, month and agenda views, events that can be added and moved | Mantine (Schedule), MUI X (Scheduler)                    |
| `DataGrid`                  | A grid with cell editing, virtual scrolling, column resize and grouping                  | MUI X, PrimeReact (DataTable, TreeTable)                 |
| Sortable lists and `Kanban` | Items dragged within and between lists, with the keyboard and announcements              | React Spectrum (drag and drop primitives), HeroUI (paid) |
| `VirtualList`               | A list of thousands of rows that draws only the visible ones                             | MUI X, Ant Design, PrimeReact                            |

## Documentation (overhaul done; items pending)

A comparison (Nov 2026) of fast-ui's documentation with the repositories and docs of 13 libraries, checked live: MUI
(Material UI), Mantine, Chakra UI, Ant Design, HeroUI, shadcn/ui, Radix Themes, Base UI, React Spectrum, PrimeReact,
Carbon, Fluent UI and React-Bootstrap. For each: the files in the repository root and `.github`, the README, the
CONTRIBUTING guide and, for eight of them (Ant, Base UI, Chakra, HeroUI, Mantine, MUI, Radix, Spectrum), AGENTS.md or
CLAUDE.md; and for nine (Mantine, shadcn/ui, Chakra, MUI's Material UI section, Base UI, Spectrum, HeroUI, PrimeReact,
Ant) the `llms.txt` index and the doc site's sections and a component page.
Not read page by page: the rest of each docs site (MUI X, Fluent, Carbon and Radix docs were not browsed).

| Found in the other libraries                                                      | How many of the 13                                                         | fast-ui                                                                                                                       |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| README, LICENSE, CONTRIBUTING                                                     | 13, 13, 12                                                                 | done                                                                                                                          |
| README length                                                                     | median 69 lines, longest 191 (Ant); most are short pointers to a docs site | about 170 lines: an overview with an index to `docs/`                                                                         |
| README "why", "who is it for", "compared to"                                      | 1 (HeroUI)                                                                 | done, with where fast-ui is behind                                                                                            |
| README environment/browser support                                                | 1 (Ant)                                                                    | done                                                                                                                          |
| CHANGELOG file                                                                    | 6                                                                          | done                                                                                                                          |
| AGENTS.md or CLAUDE.md for contributors' agents                                   | 10                                                                         | done (AGENTS.md)                                                                                                              |
| `llms.txt`                                                                        | 9 of the 10 probed (none for Radix Themes at its root URL)                 | done, and it ships in the npm package                                                                                         |
| An AI-assisted contributions policy                                               | 2 (HeroUI, Spectrum)                                                       | done                                                                                                                          |
| How to get a PR accepted, CI checks, docs-contribution guide                      | MUI, Base UI                                                               | done (no CI yet, see below)                                                                                                   |
| CODE_OF_CONDUCT                                                                   | 7                                                                          | **pending** (needs a contact)                                                                                                 |
| SECURITY.md                                                                       | 9                                                                          | **pending** (needs a contact)                                                                                                 |
| SUPPORT file                                                                      | 1 (Carbon)                                                                 | done (SUPPORT.md, no contact)                                                                                                 |
| Issue and PR templates                                                            | 13 (an issue template or a PR template)                                    | done                                                                                                                          |
| Dependabot or Renovate                                                            | 7                                                                          | not done                                                                                                                      |
| Guides: styling, TypeScript, testing, per-framework usage, principles, icons, FAQ | Mantine, Base UI, MUI, shadcn/ui                                           | done except Remix, React Router, TanStack Start and Astro (untested)                                                          |
| Hosted site with search, live demos, versioned docs                               | all 13                                                                     | **configured** (Storybook deploys to GitHub Pages via `.github/workflows/storybook.yml`; Fluent UI's docs are also Storybook) |

Done in the two documentation commits: a short README (badges, pitch, who it is for, compared to, install, quick
start, entries, what is in it, docs index); `docs/` with 21 guides (the README's sections split out, plus styling and
customization, TypeScript, icons, design principles, testing, accessibility, internationalization, browser support,
architecture, FAQ and troubleshooting, releasing); a generated component reference (`docs/components.md`, from the
doc comments); `llms.txt` and `llms-full.txt` (ours ship inside the npm package, so no hosting is needed); `AGENTS.md`;
`CONTRIBUTING.md`; `SUPPORT.md`; `CHANGELOG.md`; the MIT `LICENSE` (package and MCP server); issue and pull request
templates; package metadata; tests that the generated files are current, every component is documented and every
relative link and anchor resolves.

| Pending                                                                                                             | Needs                                                                                            | Notes                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `SECURITY.md` (how to report a vulnerability)                                                                       | **A contact address or GitHub private vulnerability reporting.** The user will decide later      | Do not create it, and do not put an email in the repository, until then                                                                                                                                                                                                                                |
| `CODE_OF_CONDUCT.md` (Contributor Covenant 2.1)                                                                     | **An enforcement contact.** The user will decide later                                           | It names a contact; same rule                                                                                                                                                                                                                                                                          |
| Copyright holder in `LICENSE`                                                                                       | Currently "The @primecoderin/fast-ui-react authors"                                              | Replace with the legal owner (a company or a person) if there should be one; copy to `mcp/LICENSE`                                                                                                                                                                                                     |
| A CI workflow (`.github/workflows/ci.yml`): typecheck, `npm test`, `npm run docs -- --check` on pull requests       | A decision to use GitHub Actions                                                                 | Needs Node 24 and `npx playwright install --with-deps chromium`; not added, since it cannot be tried locally                                                                                                                                                                                           |
| Dependabot or Renovate for dependency updates                                                                       | A decision                                                                                       | 7 of the 13 libraries use one                                                                                                                                                                                                                                                                          |
| Hosted Storybook (`npm run build-storybook` to GitHub Pages)                                                        | Enable GitHub Actions under Settings -> Pages                                                    | Workflow added (`.github/workflows/storybook.yml`); `llms.txt` and `README.md` link to it                                                                                                                                                                                                              |
| Publish to npm (published as `1.0.0`)                                                                               | Link npm Trusted Publishing on npmjs.com for tag-triggered CI releases (see `docs/releasing.md`) | Workflow added (`.github/workflows/release.yml`) with npm provenance                                                                                                                                                                                                                                   |
| A hosted documentation site: live demos, search and versioned docs                                                  | A host and an owner                                                                              | **The largest gap with every compared library** (Mantine, MUI, Chakra, shadcn/ui, Base UI, Spectrum, HeroUI all have one). Decided: the documentation lives in Storybook, as Fluent UI's does (the 19 guides are Guides pages there, rendered from `docs/`). What is left is hosting `build-storybook` |
| A keyboard and ARIA table on each component's page (Base UI, Spectrum, Mantine have one)                            | Writing it per component                                                                         | The `Keyboard` stories test the keys today; a generated table from them is possible                                                                                                                                                                                                                    |
| Recipes: a login form, a settings page, a dashboard, built from the components (shadcn/ui blocks, Mantine examples) | Decision, and tested stories                                                                     | Each recipe should be a tested story, so it cannot rot                                                                                                                                                                                                                                                 |
| Guides for Remix, React Router, TanStack Start and Astro (Mantine and shadcn/ui have them)                          | Trying each in a real app                                                                        | `docs/getting-started.md` says they are untested; only Vite and Next.js are described                                                                                                                                                                                                                  |
| A Figma kit (shadcn/ui, MUI, Ant, Chakra, Spectrum have one)                                                        | Design work                                                                                      |                                                                                                                                                                                                                                                                                                        |
| Per-component Markdown pages (Mantine's `llms/<name>.md`)                                                           | Only if an assistant needs finer retrieval than `llms-full.txt`                                  | The MCP server already answers per component                                                                                                                                                                                                                                                           |
| Migration guides                                                                                                    | A first breaking release                                                                         | Start at 1.0.0                                                                                                                                                                                                                                                                                         |
| Starter apps (Next.js, Vite) and `GitHub Discussions`                                                               | Decision                                                                                         | Mantine, shadcn/ui and Chakra have them                                                                                                                                                                                                                                                                |

## New design tokens

These go in `src/styles/tokens.css` (`npm run tokens` then updates `createTheme`'s types). Their values should come
from the Figma file where it defines them.

| Tokens                                                                   | For                                                        | Why it's needed                                                                       |
| ------------------------------------------------------------------------ | ---------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `font-family-mono`                                                       | `CodeSnippet`, `Kbd`                                       | No monospace font token exists                                                        |
| `chart-1` … `chart-5`, `chart-grid`, `chart-axis`                        | Phase 5 charts                                             | So SVG charts follow theme and branding (`chart-1` defaults to `var(--fast-primary)`) |
| `duration-fast`, `duration-normal`, `ease-standard`                      | `Accordion`, `Collapsible`, `Carousel`, `SideNav` collapse | No motion tokens exist; every animation also honours `prefers-reduced-motion`         |
| `size-header`, `size-sidenav`, `size-sidenav-collapsed`, `container-max` | `AppShell`, `SideNav`, `Container`                         | Shared sizes that tenants may want to change                                          |
| `z-sticky`, `z-fab`                                                      | `AppShell` header, `FloatingActionButton`                  | Fixed and sticky layers. Popups keep Base UI's portal order                           |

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

| Version | Contents          |
| ------- | ----------------- |
| 0.2.0   | Phases 0 and 1    |
| 0.3.0   | Phase 2           |
| 0.4.0   | Phase 3           |
| 0.5.0   | Phase 4           |
| 0.6.0   | Phase 5           |
| 0.7.0   | Phase 6           |
| 0.8.0   | Phase 7 (planned) |
| 0.9.0   | Phase 8 (planned) |
| 0.10.0  | Phase 9 (planned) |

## Decisions, with the default the plan assumes

1. **Charts:** Recharts in the `/charts` entry as an optional peer, the same choice shadcn/ui and Mantine made.
   The alternative is fast-ui's own SVG charts: no dependency, but much more work.
2. **Rich text:** TipTap in the `/editor` entry as optional peers.
3. **QR code:** a small encoder as a regular dependency. Bundlers drop it for apps that don't use `QRCode`.
4. **Names of the plain fields:** the `Form*Field` names without `Form` (`TextField`, `SelectField`, …).
5. **When to call it 1.0:** not decided. After phase 4 the core set is complete.
6. **Phases 7 to 9:** `ProgressBar` gets a `value` instead of a second component, so existing apps keep working. The
   input mask is our own small module, not a dependency. `HeatmapChart` and `Sparkline` stay plain SVG; the other new
   charts use Recharts, in the `/charts` entry.

## Not in scope

Found in some of the 13 libraries and left out on purpose, as too niche or better served by a dedicated package: an
emoji picker, code highlighting, diff and JSON viewers, floating windows, a marquee, a terminal, an organization chart,
a watermark, a knob and an angle slider, rolling numbers, Sankey, candlestick and waffle charts, an image gallery and
lightbox. The large components of phase 10 are in scope only if an app needs them.
