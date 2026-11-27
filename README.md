# @primecoder/fast-ui

The design system as a package: the tokens (colour, type, radius, shadows, dark theme, right to left,
tenant branding), the components and the patterns built from them. **Base UI** provides the accessible
behaviour, **Tailwind CSS 4** the styling, **CVA** the variants, **lucide** the icons. The components hold no
text of their own: every string a user reads arrives through props, so the app translates it.

`src/` is the design system's source, `stories/` its Storybook documentation.

## Use it in an app

```bash
npm install @primecoder/fast-ui
```

The package needs React 19 in the app (`react` and `react-dom`, which a React app already has). Everything else,
Base UI included, comes with it. `react-hook-form` is needed only for the form fields, which are a separate entry
(see [Forms](#forms)): `npm install react-hook-form` if the app uses them. `recharts` is needed only for the charts,
another separate entry (see [Charts](#charts)): `npm install recharts` if the app draws them.
The rich text editor is a third (see [Rich text](#rich-text)): it needs the TipTap packages.

**1. Import the stylesheet once**, at the app's entry. It carries the font, the tokens, the base rules and every
Tailwind class the components use, so the app needs no Tailwind and no font of its own:

```ts
import "@primecoder/fast-ui/styles.css";
```

The font is Inter, served from the package's own files (`dist/fonts/`): no `<link>` to add and no request to
another site, so a Content-Security-Policy of `font-src 'self'` allows it. One variable file per character set
covers every weight, and a browser downloads only the files whose characters a page shows (47 KB for English), and
none if the app sets another font with `createTheme`. Hebrew uses Arial. The font's licence (SIL Open Font
License) ships next to it.

**2. Wrap the app in the provider.** It sets `data-theme` and `dir` on `<html>`, applies tenant branding, and
hosts the toaster and the shared tooltip delay.

```tsx
import { Button, DesignSystemProvider } from "@primecoder/fast-ui";

export const App = () => (
  <DesignSystemProvider themeMode="light" direction="ltr">
    <Button variant="primary">Save</Button>
  </DesignSystemProvider>
);
```

### Next.js

The package works in the App Router and the Pages Router, with Turbopack or webpack. Every component module is
marked `"use client"`, so a Server Component imports components directly; the pure helpers (`createTheme`,
`cn`, `FAST_ICONS`, `TOKEN_NAMES`) are not, so a Server Component can call them too:

```tsx
// app/layout.tsx: a Server Component
import type { ReactNode } from "react";
import "@primecoder/fast-ui/styles.css";
import { createTheme, DesignSystemProvider } from "@primecoder/fast-ui";

const theme = createTheme({ branding: { primary: "#6d28d9", onPrimary: "#fff" } });

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>
        <DesignSystemProvider themeMode="light" direction="ltr" theme={theme}>
          {children}
        </DesignSystemProvider>
      </body>
    </html>
  );
}
```

- **Event handlers stay on the client.** A component that passes `onValueChange` or `onClick` is rendered from a
  Client Component file, as in any Next.js app; a Server Component can render one that takes only data.
- **Put `dir` on `<html>` in the layout** as well as on the provider, so the server's HTML is already right to
  left. The provider sets `data-theme` when the page hydrates, so until then the page shows the light theme.
- **In the Pages Router**, import the stylesheet and wrap the app in the provider in `pages/_app.tsx`.

### Theme, branding and tokens

`DesignSystemProvider` takes these props:

| Prop | Type | What it does |
| --- | --- | --- |
| `themeMode` | `"light"` \| `"dark"` \| `"system"` | The colour theme. `"system"` follows the operating system's setting and changes with it. The app keeps a user's own choice; the provider stores nothing. |
| `direction` | `"ltr"` \| `"rtl"` | The text direction (`dir` on `<html>`). |
| `theme` | `Theme` | A theme made with `createTheme` (below): the primary colour and any other design token. |
| `branding` | `TenantBranding` | Only the primary colour, with the shades derived from it. `createTheme`'s `branding` is the same object; use one of the two. |
| `toastLabels` | `ToastLabels` | The toasts' titles and dismiss text, in the user's language. English when omitted. |
| `nonce` | `string` | The page's Content-Security-Policy nonce (below). |

**`createTheme`** sets the primary colour and any design token, for both themes or for one. Make the theme
once, at module level, and pass it to the provider:

```tsx
import { createTheme, DesignSystemProvider } from "@primecoder/fast-ui";

const theme = createTheme({
  branding: { primary: "#6d28d9", onPrimary: "#fff" }, // the primary colour; its shades are derived
  tokens: { "font-family": "Georgia, serif" },         // both themes
  light: { surface: "#faf8ff" },                       // the light theme only
  dark: { surface: "#17122b" },                        // the dark theme only
});

export const App = () => (
  <DesignSystemProvider themeMode="system" direction="ltr" theme={theme}>
    {/* ... */}
  </DesignSystemProvider>
);
```

- **Token names** are the `--fast-*` variables in `src/styles/tokens.css` without the prefix: colours
  (`surface`, `fg-secondary`, `tone-error-solid`), the font (`font-family`), radii (`radius-md`), shadows
  (`shadow-card`) and the type scale (`text-body`, `text-body-line-height`, `text-h1-font-weight`). They are typed, so the editor completes them and a typo does not compile; `TOKEN_NAMES`
  lists them at run time. Storybook's Colors page shows the colour tokens.
- **What is left out.** A name that is not a token, or a value that could leave its declaration (it holds `;`,
  a brace, a comment or `url()`), is dropped, and the rest of the theme still applies. `theme.ignored` lists
  what was dropped, such as `"light.surfce"`, so data that arrives at run time can be checked.
- **Which wins.** `light` and `dark` beat `tokens`, and the theme beats `branding`: set a token in one place.
  A theme also beats the stylesheet's right-to-left rule, so a `font-family` in `tokens`, `light` or `dark`
  replaces the Arial the design system uses for Hebrew: give a font that covers Hebrew, or keep Arial after it
  in the list (`"Georgia, Arial, serif"`).
- **Another font is the app's to load.** The package ships Inter only; an app that sets another `font-family`
  loads that font itself (a `<link>`, its own `@font-face`, or a Fontsource package).
- **White label.** A tenant's look is one `createTheme` call: the primary colour, any other colour, the font,
  the corner radii, the shadows and the type scale, made from data fetched for the tenant at run time.

### A Content-Security-Policy nonce

A policy that allows inline styles only by nonce (`style-src 'nonce-…'`, without `'unsafe-inline'`) blocks every
`<style>` element that has no nonce. Pass the page's nonce to the provider, at run time, from wherever the
server puts it:

```tsx
<DesignSystemProvider themeMode="light" direction="ltr" theme={theme} nonce={nonce}>
```

The nonce goes on every `<style>` and `<script>` the design system adds: Base UI's own, and the provider's
(the theme, the branding, and the instant theme switch). `applyTheme`, `applyTenantBranding`,
`applyThemeMode` and `applyThemePreference` take it too, for an app that calls them without the provider.

### Prop conventions

Every component follows the same few rules, so one you have not used yet works like the ones you have:

| What | Props | Examples |
| --- | --- | --- |
| A value the user picks | `value` + `onValueChange` | `Tabs`, `SegmentedControl`, `TextField`, `SelectField`, `RadioGroupField`, `PhoneField`, `Combobox`, `MultiSelect`, `Slider`, `NumberField`, `Rating`, `ColorPicker`, `DateTimePicker`, `SearchInput`, `TreeSelect`, `MenuRadioGroup`, `OtpInput` |
| On or off | `checked` + `onCheckedChange` | `CheckboxBox`, `CheckboxField`, `SwitchField`, `FormCheckboxField`, `FormSwitchField` |
| Pressed or not | `pressed` + `onPressedChange` (a group: `value` + `onValueChange`, an array) | `ToggleButton`, `ToggleGroup` |
| A popup's state | `open` + `onOpenChange` | `Dialog`, `Drawer` |
| The accessible name, where there is no visible label | `aria-label` | `Tabs`, `SegmentedControl`, `DataTable`, `Popover`, `StatGroup` |
| Text the user reads | a prop (`label`, `labels`, `title`), never built in | every component |

A handler receives the new value itself (`onValueChange("active")`), not an event.

### Forms

Every form field comes in two forms. The **plain field** is in the main entry and works with any form library or
none: it is controlled, taking `value` and `onValueChange` (`checked` and `onCheckedChange` for a checkbox or
switch), and the validation message as `errorMessage`. The **bound field** is in the `/forms` entry and takes a
react-hook-form `control` and a `name` instead; it renders the plain field. An app that does not use
react-hook-form never loads it.

| Plain field (main entry) | Bound to react-hook-form (`/forms`) |
| --- | --- |
| `TextField` | `FormTextField` |
| `TextAreaField` | `FormTextAreaField` |
| `SelectField` | `FormSelectField` |
| `CheckboxField` | `FormCheckboxField` |
| `SwitchField` | `FormSwitchField` |
| `RadioGroupField` | `FormRadioGroupField` |
| `PhoneField` | `FormPhoneField` |
| `DateTimePicker` | `FormDateTimeField` |
| `TreeSelect` | `FormTreeSelectField` |

These ten inputs are **bare controls**, like `DateTimePicker` and `TreeSelect`: the box alone, without a label,
hint or message. Each has a bound field in `/forms` that adds them.

| Bare control (main entry) | Bound to react-hook-form (`/forms`) | The value |
| --- | --- | --- |
| `Combobox` | `FormComboboxField` | the chosen option's `value`, or `""` |
| `Autocomplete` | `FormAutocompleteField` | the text |
| `MultiSelect` | `FormMultiSelectField` | an array of the chosen options' `value`s |
| `TagsInput` | `FormTagsInputField` | an array of the tags |
| `NumberField` | `FormNumberField` | a number, or `null` while empty |
| `Slider` | `FormSliderField` | a number, or an array of numbers for a range |
| `Rating` | `FormRatingField` | a number from 0 (none) to the number of stars |
| `ColorPicker` | `FormColorField` | the colour as `"#rrggbb"`, or `""` |
| `DateRangePicker` | `FormDateRangeField` | `{ start, end }`, `"yyyy-MM-dd"` each |
| `FileUpload` | `FormFileUploadField` | an array of `File`s |
| `TransferList` | `FormTransferListField` | an array of the chosen items' `id`s |
| `Cascader` | `FormCascaderField` | the path: an array of the `value` of each step |
| `MentionsInput` | `FormMentionsField` | the text, with each mention written into it |
| `RichTextEditor` (`/editor`) | `FormRichTextField` (`/editor-forms`) | the text as HTML |
| `ToggleButton`, `ToggleGroup` | none | pressed or not; an array of the pressed items' `value`s |

Without react-hook-form, put a bare control in `FieldFrame` for its label, message and hint, and give the control
the label's id so it is named by it:

```tsx
import { useId, useState } from "react";
import { Combobox, FieldFrame } from "@primecoder/fast-ui";

const labelId = useId();
const [team, setTeam] = useState("");

<FieldFrame label="Team" labelId={labelId} invalid={false}>
  <Combobox aria-labelledby={labelId} options={teams} value={team} onValueChange={setTeam} noMatchesLabel="No team matches" />
</FieldFrame>;
```

With state of your own, or any other form library:

```tsx
import { useState } from "react";
import { Button, SelectField, TextField } from "@primecoder/fast-ui";

const [name, setName] = useState("");
const [role, setRole] = useState("");

<form onSubmit={save}>
  <TextField label="Name" value={name} onValueChange={setName} errorMessage={name === "" ? "Enter a name" : undefined} />
  <SelectField label="Role" value={role} onValueChange={setRole} options={roles} />
  <Button type="submit" variant="primary">Save</Button>
</form>;
```

With react-hook-form:

```tsx
import { useForm } from "react-hook-form";
import { Button } from "@primecoder/fast-ui";
import { FormTextField, FormSelectField } from "@primecoder/fast-ui/forms";

const { control, handleSubmit } = useForm({ defaultValues: { name: "", role: "" } });

<form onSubmit={handleSubmit(save)}>
  <FormTextField control={control} name="name" label="Name" rules={{ required: "Enter a name" }} />
  <FormSelectField control={control} name="role" label="Role" options={roles} />
  <Button type="submit" variant="primary">Save</Button>
</form>;
```

The bound fields take the plain field's props, except the ones react-hook-form supplies (`value`, `onValueChange`,
`errorMessage`, `invalid`, `onBlur`, `inputRef`, and `name`, which is typed to the form's field names), and add
`rules` (on the text fields) and `formatError`, which turns a stored validation message into display text. A
plain field takes the text as it is: `errorMessage` is already in the user's language. `inputRef` and `onBlur`
are for a form library that focuses the first invalid field and tracks which fields were left.

The pieces to build a field of your own (`FieldFrame`, `fieldControl`, `fieldInput`, `toErrorText`) stay in the
main entry.

### The date and time picker

`DateTimePicker` and `FormDateTimeField` (from `@primecoder/fast-ui/forms`) pick a date, a date and time, or a time.
The value is the text a native input holds (`"2026-10-24"`, `"2026-10-24T14:05"`, `"14:05"`), with no time
zone. Like every component, the picker holds no text of its own: `labels` carries each text it shows and
announces, and `locale` is a date-fns locale for the names of months and days. Both default to English. An app
in another language passes its own:

```tsx
import { he } from "date-fns/locale/he";
import type { DateTimePickerLabels } from "@primecoder/fast-ui";
import { FormDateTimeField } from "@primecoder/fast-ui/forms";

const labels: DateTimePickerLabels = { select: "בחר", today: "היום" /* ...every key */ };

<FormDateTimeField control={control} name="startDate" label="Start date" labels={labels} locale={he} />;
```

`date-fns` is a dependency of the package. An app that imports a locale (`date-fns/locale/he`) lists `date-fns`
in its own `package.json` too, so the import does not depend on how the package manager lays out `node_modules`.

### Dates, files and data

| For | Use |
| --- | --- |
| A month of days always on show, to pick a day or a range | `Calendar` (`mode="range"` for a range) |
| A start and an end day in one field | `DateRangePicker` |
| Choosing files, by button or by drop | `FileUpload` (`accept`, `maxSize`, `maxFiles`, progress and errors by file) |
| Rows of text with an avatar and actions, optionally chosen | `List` |
| A hierarchy that opens and closes, with the full keyboard | `TreeView` |
| One record's details as term and value pairs | `DescriptionList` |
| Events in order, joined by a line | `Timeline` |
| Slides that scroll and snap | `Carousel` |
| A keyboard key, code or a command | `Kbd`, `CodeSnippet` (a copy button) |

`Calendar` and `DateRangePicker` hold days as text, `"2026-10-24"`, like `DateTimePicker`, with no time zone. A day's
button is named with its weekday and its number, "Saturday 24 October 2026", so the name contains what the button
shows.

`FileUpload` never sends a file: the app does that, and reports how far it got through `statuses` (a `Map` from a
`File` to `{ progress, error }`). What it refuses (a type not in `accept`, a file over `maxSize`, one past
`maxFiles`) is reported through `onReject` with the reason, so the app words the message in its own language.
`formatFileSize(bytes, locale)` writes a size for the user's locale and is exported for the app's own use.

### Charts

The charts come from their own entry, `@primecoder/fast-ui/charts`, so an app that draws none never loads
`recharts` (an optional peer, like `react-hook-form`):

```bash
npm install recharts
```

```tsx
import { BarChart, DonutChart, GaugeChart, LineChart, Sparkline } from "@primecoder/fast-ui/charts";

const data = [
  { month: "Jan", orders: 120, returns: 12 },
  { month: "Feb", orders: 150, returns: 18 },
];

<LineChart
  aria-label="Orders and returns per month"
  data={data}
  xKey="month"
  xLabel="Month"
  series={[
    { key: "orders", label: "Orders" },
    { key: "returns", label: "Returns" },
  ]}
/>;
```

| Chart | For |
| --- | --- |
| `LineChart` | a trend over time, a few measures side by side |
| `AreaChart` | a volume over time; `stacked` for how a total divides into parts |
| `BarChart` | a comparison between categories; `stacked` for parts of each total |
| `DonutChart` | how a whole splits into five parts or fewer |
| `GaugeChart` | one value in a range (load, quota used, a score); `bands` turn it green, amber, red as it climbs (a plain SVG, `role="meter"`) |
| `Sparkline` | a tiny trend, with no axes, in a card or a table row (a plain SVG, not Recharts) |

- **SVG, themed.** The charts draw SVG, so they read CSS variables: the series take the `--fast-chart-1` to
  `--fast-chart-5` tokens in order (the first follows the primary colour, so a tenant's branding reaches the
  charts), and the grid and axis take `--fast-chart-grid` and `--fast-chart-axis`. Each series may set its own
  `color`, any CSS colour or variable. `getChartPalette` stays for libraries that draw to a canvas.
- **A table for a screen reader.** The drawing is hidden from assistive technology and the same numbers are given
  as a table named by `aria-label`. `series[].label`, `xLabel` and the number formats come from the app, so the
  charts hold no text of their own. A `Sparkline` is an image named by its `aria-label`; say the trend in words.
- **Always left to right.** The plot reads left to right on a right-to-left page too, as an axis of numbers or
  dates does; the legend and the page around it follow the page's direction.
- **Motion.** The charts grow in over 400 ms, and draw at once for a visitor who asks for less motion.
- **Numbers.** `formatValue` and `formatX` write the axis, the tooltip and the table: `(n) => `${n} kr``.
- **Size.** The chart fills the width of its container, and `height` (default 240) sets the plot's height; give
  the container a width.

### Advanced components

| For | Use |
| --- | --- |
| A search over commands, opened from a shortcut | `CommandPalette` (the app opens it, usually on Ctrl or Cmd and K) |
| Panels with draggable, keyboard-operable dividers | `ResizablePanels` |
| Moving items between two lists | `TransferList` |
| Choosing through levels (country, region, city) | `Cascader` |
| A text area that suggests people after "@" | `MentionsInput` |
| A guided walk through the page | `Tour` (a ring and a card for each step) |
| The page's main action in a corner | `FloatingActionButton` (with `actions`, it opens a menu) |
| A QR code for a link | `QRCode` (SVG, black on white whatever the theme) |
| Formatted text | `RichTextEditor`, from [its own entry](#rich-text) |

`QRCode` always draws dark on light, because a code with its colours inverted is not read by every scanner. It is an
image to a screen reader, named by `aria-label`: put the address in text beside it.

#### Rich text

The editor is built on [TipTap](https://tiptap.dev), which an app installs only if it uses the editor:

```bash
npm install @tiptap/core @tiptap/pm @tiptap/react @tiptap/starter-kit
```

```tsx
import { RichTextEditor } from "@primecoder/fast-ui/editor";
import { FormRichTextField } from "@primecoder/fast-ui/editor-forms"; // with react-hook-form
```

The two are separate entries so that using the editor alone does not need `react-hook-form`, and using the forms
without the editor does not need TipTap. The value is HTML, with paragraphs, two heading levels, bulleted and
numbered lists, bold, italic and links. **Clean it before showing text that another person wrote**: the editor writes
only those elements, but pasted HTML is the visitor's. Every text (the toolbar's names, the link field's buttons)
comes through `labels`.

### Layout and navigation

An app that imports `styles.css` has no Tailwind of its own, so the package lays pages out too:

| For | Use |
| --- | --- |
| Children in a row or a column, with a gap | `Stack` (`direction`, `gap`, `align`, `justify`, `wrap`) |
| Equal columns, or as many as fit | `Grid` (`columns`, or `minColumnWidth` for cards that wrap by themselves) |
| A page's content, centred and no wider than a limit | `Container` (`size`: `narrow`, `default`, `wide`, `full`) |
| A rule between groups | `Separator` |
| Text that goes somewhere | `Link` (`render` takes the app's router link) |
| The path to the current page | `Breadcrumbs` |
| Sections that open and close | `Accordion` (several), `Collapsible` (one) |
| A scrolling region with slim scrollbars | `ScrollArea` |
| A row of controls that is one Tab stop | `Toolbar`, `ToolbarButton`, `ToolbarSeparator` |
| Menus | `Menu`, `ContextMenu` (a right click), `Menubar` and `MenubarMenu`; items: `MenuItem`, `MenuCheckboxItem`, `MenuRadioItem`, `MenuLinkItem`, `MenuSubmenu`, `MenuGroup`, `MenuSeparator` |
| The top navigation of a site | `NavigationMenu` |
| The navigation down the side of an app | `SideNav` (sections, groups, a collapsed form of icons) |
| The frame of an app | `AppShell` (a sticky header, the navigation beside the page, the page as `<main>`) |
| The steps of a process | `Stepper` |

`Stack`, `Grid` and `Container` take a gap in steps of 4px (`gap={4}` is 16px) rather than a class, so they work
with the ready-made stylesheet. A link in any of the navigation components takes `href`, or `render` for the app's
router link: `render={<RouterLink to="/orders" />}`; the component keeps its look and the router keeps the
navigation.

```tsx
import { AppShell, Container, SideNav, Stack } from "@primecoder/fast-ui";

const [navOpen, setNavOpen] = useState(false);

<AppShell
  labels={{ navigation: "Main navigation", openNavigation: "Open menu", skipToContent: "Skip to content" }}
  navOpen={navOpen}
  onNavOpenChange={setNavOpen}
  header={<strong>Acme</strong>}
  nav={<SideNav aria-label="Main" current="orders" onNavigate={() => setNavOpen(false)} sections={sections} />}
>
  <Container>
    <Stack gap={6}>{/* the page */}</Stack>
  </Container>
</AppShell>;
```

From the `md` breakpoint (768px) the navigation is a column beside the page, `--fast-size-sidenav` wide; below it
the navigation is a drawer that the header's menu button opens. The layout sizes are tokens: `size-header`,
`size-sidenav`, `size-sidenav-collapsed`, `container-max` and `z-sticky`, which `createTheme` can change.

### An app that runs its own Tailwind 4

An app that writes its own classes with the design system's tokens (`bg-primary`, `text-fg-secondary`,
`rounded-tile`) imports the foundation instead of the ready-made stylesheet, and tells Tailwind to scan the
package for the classes the components use:

```css
@layer theme, base, components, utilities;

@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/utilities.css" layer(utilities) source("../");
@import "@primecoder/fast-ui/foundation.css";
@source "../node_modules/@primecoder/fast-ui/dist";
```

The foundation empties Tailwind's own colour, type, radius and shadow scales, so `bg-red-500` or `text-lg`
generate nothing: only the design system's tokens exist. It brings the font too (`fonts.css`, the same Inter files
as the ready-made stylesheet), which the app's bundler copies from the package like any other asset.

### AI coding assistants (MCP)

`@primecoder/fast-ui-mcp` is an MCP server that gives Claude Code, Cursor, VS Code and other assistants the
library's exact API: every component's props with types and defaults, the tokens, these guides and tested
examples, generated from the source of the version you use. Add it once:

```bash
claude mcp add fast-ui -- npx -y @primecoder/fast-ui-mcp
```

Other clients, and what it offers: [mcp/README.md](mcp/README.md).

## Develop

Developing the package needs Node 24 or later (`devEngines` in `package.json`). Apps that use the package do not:
what it ships runs in the browser, so `devEngines`, unlike `engines`, is not checked when an app installs it.

```bash
npm install
npm run storybook        # the documentation, on http://localhost:6006
npm test                 # every test: unit, then every story light, dark and right to left
npm run test:unit        # the pure logic (theming, helpers) in Node, in about a second
npm run test:stories     # every story as authored (light, left to right), with the accessibility check
npm run test:a11y        # every story again in the dark theme and right to left
npm run typecheck        # the library, the stories and the tests
npm run build            # dist/: one module per source file, types, styles.css, foundation.css, fonts
npm run mcp:build        # the MCP server (mcp/): its catalog from the source, then the server
```

- **A component's change comes with its story** in `stories/`, and an interactive one has an `Interactions`
  story. A story fails on an accessibility violation in any of its three runs (light, dark, right to left);
  a keyboard test presses `readingKeys().next` / `.previous` (stories/keyboard.ts), not a fixed arrow.
- **Stories import the design system as `@/design-system`** (and the form fields as `@/design-system/forms`),
  which resolve to `src/index.ts` and `src/forms.ts`
  (`.storybook/vite.config.mjs`, `tsconfig.stories.json`).
- **The package exports only what `src/index.ts` and `src/forms.ts` export.** A component exported from neither is not
  part of the package.
- **`src/theme/token-names.ts` is generated** from `src/styles/tokens.css` by `npm run tokens`, and the build
  runs it. A token added to `tokens.css` reaches `createTheme`'s types after that; do not edit the file by hand.
  A unit test fails while the two differ.
- **`src/styles/fonts.css` and `src/styles/fonts/` are generated** from the `@fontsource-variable/inter`
  devDependency by `npm run fonts`, and the build runs it. To update Inter, update that package; do not edit the
  files by hand. Storybook loads the font from them, as an app does.
- **Props follow the conventions above:** `value`/`onValueChange`, `checked`/`onCheckedChange`,
  `open`/`onOpenChange`, `aria-label` (never `ariaLabel`), and no built-in text.
- **A component file starts with `"use client"`** (it renders, or uses hooks or Base UI), and a pure module
  (types, class strings, `createTheme`, value helpers) does not, so Next.js Server Components can import both.
  Unit tests for pure logic live in `tests/unit/`.
- **Components may import only from this package's `src/`** and the dependencies in `package.json`. A
  component that needs the app's translations, routing or data does not belong here.

### What the build produces

| File | Made by | Content |
| --- | --- | --- |
| `dist/index.js`, `dist/**/*.js` | Vite (library mode) | one ES module per source file, `index.js` re-exporting them, so an app's bundler keeps only what it imports. Dependencies stay imports. Component modules start with `"use client"`; the pure helpers (`createTheme`, `cn`, the token names) do not, so a Server Component can call them. The React Compiler runs on it, so it imports `react/compiler-runtime` (React 19) |
| `dist/**/*.d.ts` | `tsc` | the type declarations |
| `dist/styles.css` | Tailwind CLI | the ready-made, minified stylesheet, with the font's `@font-face` rules |
| `dist/foundation.css`, `fonts.css`, `tokens.css`, `theme.css`, `global.css` | copied | the unprocessed foundation for apps with their own Tailwind |
| `dist/fonts/` | copied | Inter's variable WOFF2 files, one per character set, and the font's licence; both stylesheets point to them |

## Publish

1. **Name and registry.** `name` in `package.json` is the package's name; a scoped name (`@scope/name`) is
   private on npmjs.com unless published with `--access public`. For a private feed (Azure Artifacts, GitHub
   Packages), add its address to `package.json`:
   ```json
   "publishConfig": { "registry": "https://<your-feed-address>/" }
   ```
   and sign in to it with `npm login` or the feed's `.npmrc` instructions.
2. **Check what will ship.** `npm run build`, then `npm pack --dry-run` lists the files: `dist/` and nothing
   else (`files` in `package.json`).
3. **Version.** `npm version patch` (a fix), `minor` (a new component or prop) or `major` (a breaking
   change: a removed or renamed export or prop, a changed token name). It commits and tags in a git repository.
4. **Publish.** `npm publish`. `prepack` runs the build first.

Releases follow semantic versioning because every consuming app upgrades on its own schedule: a token or prop
that is renamed without a major version breaks them.
