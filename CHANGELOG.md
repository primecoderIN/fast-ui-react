# Changelog

All notable changes to `@primecoderin/fast-ui-react` are written here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the package follows
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Breaking changes are marked **Breaking** with what to do
instead.

## Unreleased

## 2.0.0 - 2026-12-31

Feature release aligning `@primecoderin/fast-ui-react` with `@primecoderin/fast-ui-angular` 2.0.0: adds the new
`@primecoderin/fast-ui-react/hooks` entry (29 React 19 & SSR-safe hooks) and 19 enterprise, auth, finance, utility,
and AI chat components (growing the catalog from 163 to 182 components with zero new runtime dependencies).

### Added

- **19 new enterprise, auth, finance, utility, and AI chat components (growing `@primecoderin/fast-ui-react` from 163 to 182 components for full parity with `@primecoderin/fast-ui-angular` v2.0).**
  - **Auth & finance inputs (`main` + `/forms`):** `PasswordField` & `FormPasswordField` (visibility reveal toggle,
    4-segment strength meter, customizable policy checklist, pure `evaluatePasswordStrength` helper), and
    `CurrencyField` & `FormCurrencyField` (`Intl.NumberFormat` currency formatting on blur, locale-aware numeric
    editing on focus via pure `parseLocaleNumber` / `formatEditableNumber` helpers, min/max clamping).
  - **Enterprise data & media (`main`):** `TreeTable` (`role="treegrid"`, RTL-aware indentation and keyboard
    navigation, selection, skeleton loading), `VirtualList` (SSR-safe windowed virtual scrolling with imperative
    `scrollToIndex`), `ReorderList` (drag-and-drop plus `Alt+ArrowUp`/`Alt+ArrowDown`, move buttons, and polite
    live-region announcements), and `ImageLightbox` (Base UI `Dialog` full-screen modal gallery with zoom, 90°
    rotation, thumbnails, and RTL keyboard shortcuts).
  - **Admin & page utilities (`main`):** `Affix` (`IntersectionObserver` sticky container with `data-affixed`),
    `BackToTop` (reduced-motion-aware scroll-to-top button), `Watermark` (CSP-friendly tiled diagonal SVG overlay),
    `Highlight` (XSS-safe `<mark>` query highlighter), and `Sensitive` (blur-masked PII/balance wrapper with optional
    click/keyboard reveal toggle).
  - **AI & chat interfaces (`main`):** `CodeBlock` (multi-line LTR code viewer with filename/language header, line
    numbers, highlighted lines, word-wrap toggle, and copy confirmation), `MessageBubble` (role-aware `user` /
    `assistant` / `system` chat bubbles with Base UI avatar image fallback, streaming cursor, and footer actions),
    `MessageScroller` (`role="log"` conversation viewport with floating jump-to-latest control), `PromptInput`
    (auto-growing IME-safe composer with `streaming` Stop state and header/footer/actions slots), `PromptSuggestions`
    (clickable starter prompt pills and cards), and `Trace` (collapsible AI reasoning and tool-execution step viewer).
- **New `@primecoderin/fast-ui-react/hooks` entry (29 zero-dependency, React 19 & SSR-safe hooks).**
  - **Design system context & feedback:** `useTheme` (reads live `themeMode`, `resolvedTheme`, `direction`, `branding`,
    and `insideProvider` from `DesignSystemProvider`) and `useAppToast` (also kept in the main entry for backward
    compatibility).
  - **State & UI ergonomics:** `useDisclosure` (`open`, `onOpen`, `onClose`, `onToggle`, `onOpenChange` aligned with
    `Dialog`, `Drawer`, `Popover` and `CommandPalette`), `useControllableState`, `useDebouncedValue`,
    `useDebouncedCallback` (with `.cancel()` and `.flush()`), `useThrottledValue`, `useToggle` (boolean or ordered
    option tuples), and `usePrevious` (React Compiler safe without render-time ref reads).
  - **Storage & clipboard:** `useLocalStorage` and `useSessionStorage` (SSR-safe `useSyncExternalStore` with same-tab
    and cross-tab synchronization plus a `removeValue` helper), and `useClipboard`.
  - **Responsive, media & browser state:** `useMediaQuery`, `useBreakpoint` (Tailwind CSS 4 `sm`–`2xl`),
    `useReducedMotion`, `useColorScheme`, `useOnline`, and `useDocumentTitle`.
  - **DOM, geometry, scroll & input events:** `useHotkeys` (platform-adaptive `"mod"`, ignores editable inputs by
    default), `useClickOutside` (with `ignoreRefs`), `useElementSize`, `useViewportSize`, `useIntersectionObserver`,
    `useWindowScroll`, `useHover`, and `useMergedRefs` (React 19 cleanup-ref aware).
  - **Timers & hydration:** `useHydrated`, `useInterval`, and `useTimeout`.
- New [Hooks guide](docs/hooks.md) (in Markdown, Storybook under **Guides / Hooks**, `llms.txt`, and the MCP server),
  Storybook browser interaction suite (`stories/hooks/hooks.stories.tsx`), and live **Hooks (`/hooks`)** section in the
  interactive `/playground/`.

## 1.1.0 - 2026-12-20

Feature release adding Phase 7 (feedback and display) and Phase 8 (inputs and form fields), growing
`@primecoderin/fast-ui-react` from 128 to 163 components with zero new runtime dependencies.

### Added

- **Phase 8: inputs (10 component families / 12 main-entry components + 6 `/forms` fields).**
  - `DateInput` & `FormDateInputField` (`/forms`) — keyboard-editable day/month/year spinbutton segments (`dmy`,
    `mdy`, `ymd`), paste support, optional clear button, and inline `Calendar` popup storing `"yyyy-MM-dd"`.
  - `TimeInput` & `FormTimeInputField` (`/forms`) — keyboard-editable 24-hour or 12-hour (AM/PM) time segments with
    optional seconds and optional `TimeSliders` popover, always storing 24-hour `"HH:mm"` / `"HH:mm:ss"`.
  - `MonthPicker` — 12-month grid with RTL-aware arrow/PageUp/PageDown navigation and `min`/`max` bounds (`"yyyy-MM"`).
  - `YearPicker` — decade grid with RTL-aware keyboard stepping, `min`/`max` bounds, and decade navigation.
  - `Chip`, `ChipGroup` & `FormChipGroupField` (`/forms`) — selectable filter pills built on Base UI `Toggle` and
    `ToggleGroup`.
  - `CheckboxGroupField` & `FormCheckboxGroupField` (`/forms`) — labelled checkbox group on Base UI `CheckboxGroup`
    storing a `string[]` value.
  - `CardChoice` & `FormCardChoiceField` (`/forms`) — selectable card options (single radio mode on Base UI
    `RadioGroup`, or `multiple` checkbox mode on Base UI `CheckboxGroup`) with title, description, icon, and badge.
  - `ButtonGroup` & `SplitButton` — joined horizontal/vertical button strip and split primary action + `Menu` button.
  - `MaskedTextField` & `FormMaskedField` (`/forms`) — pattern-formatted text field (`9`, `a`, `*`, escaped literals)
    backed by a pure, unit-tested mask engine (`applyMask`, `maskPlaceholder`), caret preservation, and
    `valueMode="masked" | "unmasked"`.
  - `EditableText` — inline click-to-edit text (single-line or `multiline`) confirming on Enter / blur and cancelling
    on Escape with focus restoration.
- **Phase 7: feedback and display (10 new components + determinate `ProgressBar`).**
  - `ProgressBar` now supports determinate progress (`value`, `max`, `tone`, `size`, `showLabel`, `displayValue`)
    alongside its existing indeterminate sliding bar.
  - `ProgressCircle` — circular SVG progress ring on Base UI `Progress` (determinate arc or spinning indeterminate
    mode) with optional centred content.
  - `Table` (`Table`, `TableHead`, `TableBody`, `TableFooter`, `TableRow`, `TableHeaderCell`, `TableCell`,
    `TableCaption`) — plain semantic HTML table primitives styled with design tokens, `dense`, `striped`, and
    `selected` states.
  - `Image` — image frame with graceful fallback while loading or on error, optional `ratio`, `fit`, and `radius`.
  - `AspectRatio` — locks media or embeds to a fixed `ratio`.
  - `AvatarGroup` — overlapping `Avatar` discs using logical negative margins with a `+N` overflow counter.
  - `Indicator` — status dot or count badge anchored on a logical corner (`top-end`, `top-start`, `bottom-end`,
    `bottom-start`) of any child, with `pulse` and `hidden`.
  - `Popconfirm` — compact Base UI `Popover` confirmation bubble beside a trigger button, supporting async `onConfirm`
    loading state and initial focus on Cancel.
  - `Result` — full-page or section outcome display (`success`, `error`, `warning`, `info`, `not-found`, `forbidden`)
    with actions and optional detail area.
  - `LoadingOverlay` — translucent veil with centred `Spinner` over one region, setting `inert` on covered controls
    and `aria-busy` on the container.
  - `NotificationList` — persistent inbox-style notification list with read/unread state, timestamps, inline actions,
    mark-as-read, dismissal with keyboard focus retention, and empty state slot.
- Optional `tone: "brand"` option on `useAppToast()` (`ToastOptions`) so a toast can follow the active theme's
  primary brand tokens (`--fast-primary*`) instead of fixed semantic intent colours.
- Standalone GitHub Pages landing page (`site/`) at the site root (`/`) built with `@primecoderin/fast-ui-react`,
  featuring an interactive live playground (runtime tenant branding, Light/Dark mode, LTR/RTL, forms, charts, table,
  tabs, dialogs, and toasts), feature overview, quick-start snippets, modular entry reference, categorized component
  links, and MCP / `llms.txt` setup.
- Hosted `llms.txt` and `llms-full.txt` at the GitHub Pages root alongside updated `sitemap.xml` and `robots.txt`.

### Changed

- Hosted Storybook moved to `/storybook/` on GitHub Pages, with automatic client-side redirects preserving legacy
  `/?path=...` and `/?id=...` deep links.

## 1.0.0 - 2026-11-28

First stable release of `@primecoderin/fast-ui-react` and `@primecoderin/fast-ui-react-mcp`.

### Added

- Expanded npm package metadata (`author`, keyword-rich descriptions, and search keywords) for both
  `@primecoderin/fast-ui-react` and `@primecoderin/fast-ui-react-mcp`.
- SEO metadata, Open Graph / Twitter cards, JSON-LD structured data, `robots.txt`, and `sitemap.xml` for the hosted
  Storybook documentation site.
- Live npm version and Storybook badges in `README.md`.

### Changed

- Graduated both packages from `0.1.0` to stable `1.0.0` with strict semantic versioning.

## 0.1.0 - 2026-11-27

Initial public release of `@primecoderin/fast-ui-react` and `@primecoderin/fast-ui-react-mcp`, covering the design tokens
(colour, type, radius, shadows, dark theme, right to left, tenant branding), 128 components and patterns across
phases 0 to 6 of the [roadmap](ROADMAP.md), the Storybook documentation with light/dark/RTL accessibility and
SSR/hydration tests, and the MCP server for coding assistants.

### Added

- **The guides in Storybook.** Every guide in `docs/` is a page in Storybook (under **Guides**; testing and design
  principles are the **Testing** and **Introduction** pages they are generated from), rendered from
  the same Markdown (links between guides work; links to other files open them on GitHub).
- **Form fields without react-hook-form.** `TextField`, `TextAreaField`, `SelectField`, `CheckboxField`,
  `SwitchField`, `RadioGroupField` and `PhoneField` in the main entry; the `Form*` twins stay in
  `@primecoderin/fast-ui-react/forms`.
- **Inputs:** `Combobox`, `Autocomplete`, `MultiSelect`, `TagsInput`, `Slider`, `NumberField`, `ToggleButton`,
  `ToggleGroup`, `Rating`, `ColorPicker` (bare controls, each with a `Form*Field` where it is a form value).
- **Layout and navigation:** `Stack`, `Grid`, `Container`, `Separator`, `Link`, `Breadcrumbs`, `Accordion`,
  `Collapsible`, `ScrollArea`, `Toolbar`, `ContextMenu`, `Menubar`, `NavigationMenu`, `SideNav`, `AppShell`,
  `Stepper`; `Menu` gains submenus, checkbox items and radio groups.
- **Dates, files and data display:** `Calendar`, `DateRangePicker`, `FileUpload`, `Carousel`, `TreeView`,
  `TreeSelect`, `Kbd`, `CodeSnippet`, `DescriptionList`, `Timeline`.
- **Charts**, a new entry `@primecoderin/fast-ui-react/charts` on `recharts` (an optional peer dependency): `LineChart`,
  `AreaChart`, `BarChart`, `DonutChart`, `GaugeChart` and `Sparkline`. New tokens `chart-1` to `chart-5`,
  `chart-grid` and `chart-axis`. The line, area, bar and donut charts give their data as a
  table for screen readers; the gauge is a `meter` and the sparkline an image with a name.
- **Advanced components:** `CommandPalette`, `ResizablePanels`, `TransferList`, `Cascader`, `MentionsInput`, `Tour`,
  `FloatingActionButton`, `QRCode` (on `uqr`), and `RichTextEditor` in a new entry `@primecoderin/fast-ui-react/editor`
  (TipTap packages as optional peer dependencies), with `FormRichTextField` in `@primecoderin/fast-ui-react/editor-forms`.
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

- **Review pass (accessibility, correctness, security, theming, right to left).** About 120 fixes across the
  components, found by reading every component against its documentation and by running every story on a server and
  hydrating it in a browser. Highlights, with what an app may notice:
  - **Breaking.** `DataTableExpansion` requires `onExpandedChange` and `toggleLabel` and renders a disclosure button in
    each row; `AppShell`'s `labels.closeNavigation` is required and the narrow-screen drawer has a close button.
  - **Security.** A theme value with an unclosed quote or bracket, or `image()`, is dropped (it could swallow the
    declarations after it); the rich text editor's own `<style>` carries the provider's CSP nonce; the editor keeps only
    what its toolbar makes, and a link keeps only its address.
  - **Correctness.** `Calendar` no longer throws on an unreadable date and no longer mismatches on hydration;
    `FileUpload`'s `name` submits its files in a native form; `MultiSelect` keeps the order chosen; the rich text
    editor's link field no longer submits the surrounding form; `MentionsInput` closes its list on blur;
    `ResizablePanels` ends a drag on cancel; `PhoneField` keeps its country when cleared and reads a pasted `+44…`
    number; `TagsInput` ignores Enter during IME composition; read-only `OtpInput` ignores Backspace; `SideNav` groups
    open when the page moves into them; `Tour` no longer scrolls again on every render.
  - **Accessibility.** Focus is kept after removing a tag or file, after choosing a month, and on a Carousel or
    Pagination end button (which are now `aria-disabled`: tests using `toBeDisabled()` on them check
    `aria-disabled`); `aria-current` on the current step (even with an error), today, and a collapsed nav group; live
    status for confirmations and file errors; Rating stars and Carousel dots are at least 24 px; icon buttons have 4.9:1
    contrast; the gauge's `aria-valuenow` stays in range; a Slider's description and invalid state reach the range
    input; a `ContextMenu` area is a named tab stop; the Tour moves focus to each step's title.
  - **Theming.** Selected rows, row hover and the info card follow the brand; light `getChartPalette().series[0]` is
    `#00977A`; charts re-measure when the font changes; the provider restores `dir` and `data-theme` on unmount; the
    style ids are exported (`THEME_STYLE_ID`, `BRANDING_STYLE_ID`) so a server can render the theme before hydration.
    Body text is now 14 px and follows the `text-body` token (it was 15 px).
  - **Right to left.** The `ColorPicker` hue slider, the `Cascader` divider, the toast swipe direction, the number
    field and the chart tooltip and gauge text follow the page direction correctly; weeks start on the locale's first day.
  - **New.** `valueText` on `ProgressBar`; `emptyFocusRef` on `TagGroup`; `required` on `Rating`; `resultsLabel` on
    `Combobox`, `Autocomplete` and `TreeSelect` (`labels.results` on `MultiSelect`); `rules` on every react-hook-form
    field; the `text-figure` token; type-ahead in `TreeView`; Ctrl/Cmd+K in the editor; line and area series after the
    first are dashed; `readInternationalPhone`; props types for every component are exported.
  - **Checks.** Every story is also rendered on a server and hydrated in a browser (`npm run test:ssr`); a unit test
    checks every optional property is declared `| undefined`; a CI workflow runs all of it.
- The date and time picker's day buttons are named with their weekday and number ("Saturday 24 October 2026")
  instead of only the number, which failed WCAG's label-in-name check.
- The README's advice on setting a font no longer claims that Hebrew keeps Arial when `font-family` is set.
