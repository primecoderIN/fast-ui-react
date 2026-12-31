# @primecoderin/fast-ui-react

[![npm version](https://img.shields.io/npm/v/@primecoderin/fast-ui-react.svg)](https://www.npmjs.com/package/@primecoderin/fast-ui-react)
[![Website](https://img.shields.io/badge/Website-fast--ui--react-00c5c1.svg)](https://primecoderin.github.io/fast-ui-react/)
[![Storybook](https://img.shields.io/badge/Storybook-live_docs-ff4785.svg)](https://primecoderin.github.io/fast-ui-react/storybook/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![React 19](https://img.shields.io/badge/React-19-149eca.svg)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8.svg)
![TypeScript](https://img.shields.io/badge/types-included-3178c6.svg)

A React design system: the tokens (colour, type, radius, shadows, dark theme, right to left, tenant branding), 182
components and patterns, 29 hooks, and form fields for react-hook-form. **Base UI** provides the accessible behaviour,
**Tailwind CSS 4** the styling, **CVA** the variants and **lucide** the icons.

- **Accessible by construction.** Every story, which is every component state, is tested with axe in the light theme,
  the dark theme and right to left, and the keyboard behaviour is tested with real key presses.
- **Brandable.** One call, `createTheme`, sets the primary colour, the font and any other token, per app or per
  tenant, with no rebuild.
- **Right to left and translatable.** Components hold no text of their own: every string arrives through props, so
  the app translates it with any i18n library.
- **No CSS-in-JS.** Static CSS from one stylesheet; no runtime style engine and no Tailwind needed in the app.
- **One package to install.** One package plus React. Form, chart and editor features are separate entries that need their
  own optional packages only if you import them.
- **Server Components friendly.** Works in the Next.js App Router and Pages Router.
- **Made for assistants too.** An [MCP server](mcp/README.md) and [`llms.txt`](llms.txt) let coding assistants use it
  correctly.

## Install

```bash
npm install @primecoderin/fast-ui-react
```

It needs React 19 (`react` and `react-dom`) and nothing else.

## Quick start

```tsx
// 1. Import the stylesheet once, at the app's entry. It carries the font, the tokens and every class.
import "@primecoderin/fast-ui-react/styles.css";

// 2. Wrap the app in the provider: theme, direction, branding, toasts.
import { Button, DesignSystemProvider, TextField } from "@primecoderin/fast-ui-react";
import { useState } from "react";

export const App = () => {
  const [name, setName] = useState("");
  return (
    <DesignSystemProvider themeMode="light" direction="ltr">
      {/* 3. Use the components. Every text is a prop. */}
      <TextField label="Name" value={name} onValueChange={setName} />
      <Button variant="primary">Save</Button>
    </DesignSystemProvider>
  );
};
```

More in [Getting started](docs/getting-started.md): the font, the entries, Next.js, theming.

## Entries

| Import                                       | Content                                                             | Also install                                                |
| -------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------- |
| `@primecoderin/fast-ui-react`                | Components, patterns, plain form fields, theming                    | nothing                                                     |
| `@primecoderin/fast-ui-react/forms`          | Form fields bound to [react-hook-form](https://react-hook-form.com) | `react-hook-form`                                           |
| `@primecoderin/fast-ui-react/charts`         | Line, area, bar, donut, gauge charts and sparklines                 | `recharts`                                                  |
| `@primecoderin/fast-ui-react/editor`         | Rich text editor                                                    | `@tiptap/core @tiptap/pm @tiptap/react @tiptap/starter-kit` |
| `@primecoderin/fast-ui-react/editor-forms`   | The editor as a react-hook-form field                               | the TipTap packages and `react-hook-form`                   |
| `@primecoderin/fast-ui-react/hooks`          | 29 zero-dependency, React 19 and SSR-safe hooks                     | nothing                                                     |
| `@primecoderin/fast-ui-react/styles.css`     | The ready-made stylesheet                                           | nothing                                                     |
| `@primecoderin/fast-ui-react/foundation.css` | Tokens and base rules, for an app that runs its own Tailwind 4      | nothing                                                     |

## What is in it

| Area             | Examples                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Forms            | `TextField`, `PasswordField`, `CurrencyField`, `TextAreaField`, `MaskedTextField`, `SelectField`, `CheckboxField`, `CheckboxGroupField`, `SwitchField`, `RadioGroupField`, `CardChoice`, `Chip`, `ChipGroup`, `PhoneField`, `NumberField`, `Combobox`, `Autocomplete`, `MultiSelect`, `TagsInput`, `Slider`, `Rating`, `ColorPicker`, `OtpInput`, `FileUpload`, `MentionsInput`, `EditableText`, and a `Form*Field` for react-hook-form                                                                                        |
| Dates            | `Calendar`, `DateRangePicker`, `DateTimePicker`, `DateInput`, `TimeInput`, `MonthPicker`, `YearPicker`                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Overlays         | `Dialog`, `Drawer`, `Popover`, `Popconfirm`, `Tooltip`, `Menu`, `ContextMenu`, `CommandPalette`, `ImageLightbox`, toasts (`useAppToast`), `Tour`                                                                                                                                                                                                                                                                                                                                                                               |
| Layout           | `Stack`, `Grid`, `Container`, `AspectRatio`, `AppShell`, `ResizablePanels`, `ScrollArea`, `Separator`, `Affix`, `BackToTop`                                                                                                                                                                                                                                                                                                                                                                                                    |
| Navigation       | `Tabs`, `SideNav`, `NavigationMenu`, `Menubar`, `Breadcrumbs`, `Pagination`, `Stepper`, `Link`                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Data display     | `DataTable`, `TreeTable`, `VirtualList`, `ReorderList`, `Table`, `List`, `Card`, `Stat`, `Timeline`, `TreeView`, `DescriptionList`, `Avatar`, `AvatarGroup`, `Image`, `Indicator`, `StatusBadge`, `SkeletonText` and the other skeletons, `Carousel`, `QRCode`, `Watermark`, `Highlight`, `Sensitive`                                                                                                                                                                                                                          |
| Feedback         | `Alert`, `EmptyState`, `Result`, `NotificationList`, `LoadingOverlay`, `Spinner`, `ProgressBar`, `ProgressCircle`, `ButtonGroup`, `SplitButton`, toasts (`useAppToast`)                                                                                                                                                                                                                                                                                                                                                        |
| AI & chat        | `MessageBubble`, `MessageScroller`, `PromptInput`, `PromptSuggestions`, `Trace`, `CodeBlock`                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Charts           | `LineChart`, `AreaChart`, `BarChart`, `DonutChart`, `GaugeChart`, `Sparkline`                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Rich content     | `RichTextEditor`, `CodeSnippet`, `CodeBlock`, `Kbd`                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Hooks (`/hooks`) | `useTheme`, `useAppToast`, `useDisclosure`, `useControllableState`, `useDebouncedValue`, `useDebouncedCallback`, `useThrottledValue`, `useToggle`, `usePrevious`, `useLocalStorage`, `useSessionStorage`, `useClipboard`, `useMediaQuery`, `useBreakpoint`, `useReducedMotion`, `useColorScheme`, `useOnline`, `useDocumentTitle`, `useHotkeys`, `useClickOutside`, `useElementSize`, `useViewportSize`, `useIntersectionObserver`, `useWindowScroll`, `useHover`, `useMergedRefs`, `useHydrated`, `useInterval`, `useTimeout` |

The complete list, with the import and the props of each, is the [component reference](docs/components.md). The
[live Storybook](https://primecoderin.github.io/fast-ui-react/storybook/) (or locally via [Develop](#develop)) shows each one
running, with its variants, states and keyboard behaviour.

## Who is it for

A good fit for:

- **Business applications** (admin panels, dashboards, back offices) with forms, tables, pickers, dialogs and charts.
- **Branded or multi-tenant apps**: one `createTheme` call changes the brand, per tenant, at run time.
- **Translated and right-to-left apps**: no text is built in, and every component is tested mirrored.
- **Teams that use Tailwind, or none**: the ready-made stylesheet needs no Tailwind in the app; an app that runs
  Tailwind 4 imports the foundation CSS instead.

Not a fit for: Vue, Svelte or Angular (it is React only); Material Design or another prescribed look; an app that wants
the component source copied into its own repository (see shadcn/ui below); or one that needs a data grid or scheduler
today (planned, not built: see the [roadmap](ROADMAP.md)).

## Compared to

| Library                  | How fast-ui differs                                                                                                                                                                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **shadcn/ui**            | shadcn/ui copies component source into your app, which you then own and edit. fast-ui is a versioned package you upgrade, with one theme for every component.                                                                                                    |
| **MUI, Chakra UI**       | These style through Emotion, a CSS-in-JS runtime, by default. fast-ui ships static CSS and has no style runtime.                                                                                                                                                 |
| **Mantine**              | The closest in scope (components, dates, charts, forms, an editor). Mantine has more components, hooks, a hosted documentation site and a far larger community; fast-ui is built on Tailwind 4 and Base UI, and tests every component in dark and right to left. |
| **HeroUI, Radix Themes** | Also Tailwind-era libraries. HeroUI uses React Aria and Radix Themes uses Radix primitives; fast-ui uses Base UI.                                                                                                                                                |

Where fast-ui is behind today: it is new, it has fewer components than the largest libraries, and it is still growing
its community. The [roadmap](ROADMAP.md) tracks what is planned.

## Browser support

Current Chrome, Edge, Firefox and Safari: the floor is Tailwind CSS 4's (Chrome 111, Safari 16.4, Firefox 128). The
tests run in Chromium. Details in [Browser support](docs/browser-support.md).

## Documentation

These guides are Markdown in [docs/](docs/), and the same pages are in the
[hosted Storybook](https://primecoderin.github.io/fast-ui-react/storybook/) (and locally with `npm run storybook`, see
[Develop](#develop)): under **Guides**, except Testing and Design principles, which are the **Testing** and
**Introduction** pages.

|                                                        |                                                                       |
| ------------------------------------------------------ | --------------------------------------------------------------------- |
| [Getting started](docs/getting-started.md)             | Install, stylesheet, font, provider                                   |
| [Next.js](docs/nextjs.md)                              | App Router, Pages Router, Server Components                           |
| [Theme, branding and tokens](docs/theming.md)          | Brand colours, fonts, dark mode, white-label, CSP nonce, own Tailwind |
| [Prop conventions](docs/conventions.md)                | The names every component follows                                     |
| [Styling and customization](docs/customization.md)     | Theme, tokens, classes, variants, composing                           |
| [TypeScript](docs/typescript.md)                       | Props types, generic form fields, module settings                     |
| [Forms](docs/forms.md)                                 | Plain fields and react-hook-form fields                               |
| [Dates, files and data](docs/dates-files-data.md)      | Calendars, pickers, upload, trees                                     |
| [Charts](docs/charts.md)                               | The charts entry                                                      |
| [Advanced components](docs/advanced-components.md)     | Command palette, panels, editor, tour                                 |
| [Hooks](docs/hooks.md)                                 | 29 zero-dependency hooks in `/hooks`                                  |
| [Layout and navigation](docs/layout-and-navigation.md) | App shell, navigation, menus                                          |
| [Icons](docs/icons.md)                                 | lucide, the `icon` prop, `FAST_ICONS`                                 |
| [Design principles](docs/design-principles.md)         | Tokens, variants, state, presentation only                            |
| [Internationalization](docs/internationalization.md)   | Translation, right to left, locales                                   |
| [Testing](docs/testing.md)                             | Finding components in Playwright tests                                |
| [Accessibility](docs/accessibility.md)                 | What is built in, how it is tested, the limits                        |
| [Browser support](docs/browser-support.md)             | Supported browsers                                                    |
| [Components](docs/components.md)                       | Every component and its props                                         |
| [Troubleshooting and FAQ](docs/faq.md)                 | Common problems                                                       |
| [Architecture](docs/architecture.md)                   | How the package is built                                              |
| [AI coding assistants](docs/ai-assistants.md)          | The MCP server and `llms.txt`                                         |
| [Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md)      | What changed, what is planned                                         |

## Getting help

Start with [Troubleshooting and FAQ](docs/faq.md); then open an issue (bug report and feature request templates are
provided). See [SUPPORT.md](SUPPORT.md). A coding assistant can use [llms.txt](llms.txt) or the
[MCP server](mcp/README.md).

## Develop

Storybook is the interactive documentation: every component running with its props, variants, states and
keyboard behaviour, and the guides below under **Guides**. It needs Node 24 or later, which developing the package
needs and using it does not.

```bash
npm install
npm run storybook   # http://localhost:6006
npm test            # every test: unit, then every story light, dark and right to left
```

[CONTRIBUTING.md](CONTRIBUTING.md) has the commands, the definition of done for a component and how to submit a
change. Maintainers: [Releasing](docs/releasing.md).

## Status and versioning

The package follows [semantic versioning](https://semver.org): breaking changes ship only in a major version and are
marked in [the changelog](CHANGELOG.md). The [roadmap](ROADMAP.md) lists what is planned.

## Licence

[MIT](LICENSE). The bundled Inter font is under the SIL Open Font License; its licence ships next to the font files.
