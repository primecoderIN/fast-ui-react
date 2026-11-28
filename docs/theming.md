# Theme, branding and tokens

`DesignSystemProvider` takes these props:

| Prop          | Type                                | What it does                                                                                                                                             |
| ------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `themeMode`   | `"light"` \| `"dark"` \| `"system"` | The colour theme. `"system"` follows the operating system's setting and changes with it. The app keeps a user's own choice; the provider stores nothing. |
| `direction`   | `"ltr"` \| `"rtl"`                  | The text direction (`dir` on `<html>`).                                                                                                                  |
| `theme`       | `Theme`                             | A theme made with `createTheme` (below): the primary colour and any other design token.                                                                  |
| `branding`    | `TenantBranding`                    | Only the primary colour, with the shades derived from it. `createTheme`'s `branding` is the same object; use one of the two.                             |
| `toastLabels` | `ToastLabelsInput`                  | The toasts' titles and dismiss text, in the user's language. Any left out are in English.                                                                |
| `nonce`       | `string`                            | The page's Content-Security-Policy nonce (below).                                                                                                        |

**`createTheme`** sets the primary colour and any design token, for both themes or for one. Make the theme
once, at module level, and pass it to the provider:

```tsx
import { createTheme, DesignSystemProvider } from "@primecoderin/fast-ui-react";

const theme = createTheme({
  branding: { primary: "#6d28d9", onPrimary: "#fff" }, // the primary colour; its shades are derived
  tokens: { "font-family": "Georgia, serif" }, // both themes
  light: { surface: "#faf8ff" }, // the light theme only
  dark: { surface: "#17122b" }, // the dark theme only
});

export const App = () => (
  <DesignSystemProvider themeMode="system" direction="ltr" theme={theme}>
    {/* ... */}
  </DesignSystemProvider>
);
```

- **Token names** are the `--fast-*` variables in the package's `dist/tokens.css` without the prefix: colours
  (`surface`, `fg-secondary`, `tone-error-solid`), the font (`font-family`), radii (`radius-md`), shadows
  (`shadow-card`) and the type scale (`text-body`, `text-body-line-height`, `text-h1-font-weight`). They are typed, so the editor completes them and a typo does not compile; `TOKEN_NAMES`
  lists them at run time. Storybook's Colors page shows the colour tokens.
- **What is left out.** A name that is not a token, or a value that could leave its declaration (it holds `;`,
  a brace, a comment, `url()` or `image()`, or an unclosed quote or bracket), is dropped, and the rest of the
  theme still applies. `theme.ignored` lists what was dropped, such as `"light.surfce"`, so data that arrives at run time can be checked.
- **What follows the primary.** The ramp of fills, hovers, links and focus, and also selected rows, row hover and the
  info card. The success, warning, error and info tones stay as they are, so a red or green brand never looks like
  an error or a success.
- **On unmount** the provider puts back the `dir` and `data-theme` the page had before it.
- **Which wins.** `light` and `dark` beat `tokens`, and the theme beats `branding`: set a token in one place.
  A theme also beats the stylesheet's right-to-left rule, so a `font-family` in `tokens`, `light` or `dark`
  replaces the Arial the design system uses on right-to-left pages: give a font that covers the page's script, or
  keep Arial after it in the list (`"Georgia, Arial, serif"`).
- **Another font is the app's to load.** The package ships Inter only; an app that sets another `font-family`
  loads that font itself (a `<link>`, its own `@font-face`, or a Fontsource package).
- **White label.** A tenant's look is one `createTheme` call: the primary colour, any other colour, the font,
  the corner radii, the shadows and the type scale, made from data fetched for the tenant at run time.

## Changing it at run time

Everything the provider takes can change while the app runs, with no reload and no rebuild:

```tsx
const theme = useMemo(
  () => createTheme({ branding: { primary }, tokens: { "font-family": font } }),
  [primary, font],
);

<DesignSystemProvider themeMode={mode} direction={direction} theme={theme}>
```

- **Colours and font.** Pass a new `theme` (or `branding`): a colour the user picked, a font, the tenant fetched
  after sign-in. The provider rewrites its one `<style>` element in place. The variables live on `<html>`, so every
  component, popups in `<body>` included, takes the new values at once, and the charts measure their axes again
  for a new font. The provider compares the CSS text, so a theme rebuilt with the same values costs nothing.
- **Light and dark.** Change `themeMode`; the switch cross-fades where the browser supports view transitions and
  the visitor has not asked for reduced motion.
- **Direction.** Change `direction`; see [Internationalization](internationalization.md).

## Several tenants

One provider sets the page's look, so a page shows one tenant at a time: a multi-tenant app builds the theme from
the signed-in tenant's data. That data is checked (unknown token names and unsafe values are dropped and listed in
`theme.ignored`), but not judged:

- **Contrast is the tenant's.** `onPrimary`, the text on the primary fill, is not derived from the primary colour:
  it stays the default dark text unless given, so a dark primary needs `onPrimary: "#fff"`. Nothing checks that a
  tenant's colours are readable.
- **Not every value is a token.** Colours, the font, the type scale, radii, shadows and the layout sizes are; the
  spacing scale, the focus ring's width and the animation timings are not.

## A Content-Security-Policy nonce

A policy that allows inline styles only by nonce (`style-src 'nonce-…'`, without `'unsafe-inline'`) blocks every
`<style>` element that has no nonce. Pass the page's nonce to the provider, at run time, from wherever the
server puts it:

```tsx
<DesignSystemProvider themeMode="light" direction="ltr" theme={theme} nonce={nonce}>
```

The nonce goes on every `<style>` and `<script>` the design system adds: Base UI's own, and the provider's
(the theme, the branding, and the instant theme switch). `applyTheme`, `applyTenantBranding`,
`applyThemeMode` and `applyThemePreference` take it too, for an app that calls them without the provider.

## An app that runs its own Tailwind 4

An app that writes its own classes with the design system's tokens (`bg-primary`, `text-fg-secondary`,
`rounded-tile`) imports the foundation instead of the ready-made stylesheet, and tells Tailwind to scan the
package for the classes the components use:

```css
@layer theme, base, components, utilities;

@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/utilities.css" layer(utilities) source("../");
@import "@primecoderin/fast-ui-react/foundation.css";
@source "../node_modules/@primecoderin/fast-ui-react/dist";
```

The foundation empties Tailwind's own colour, type, radius and shadow scales, so `bg-red-500` or `text-lg`
generate nothing: only the design system's tokens exist. It brings the font too (`fonts.css`, the same Inter files
as the ready-made stylesheet), which the app's bundler copies from the package like any other asset.
