# Styling and customization

From the broadest change to the narrowest: the theme, a token in one place, a class on one element, a wrapper.

## 1. The theme: every component at once

`createTheme` sets the primary colour, the font, the radii or any other token for the whole app or for one tenant.
This is the way to apply a brand; it needs no CSS. See [Theme, branding and tokens](theming.md).

## 2. A token: one value, wherever it is used

Every colour, size and radius is a CSS variable (`--fast-primary`, `--fast-surface` ...) that the components read
through Tailwind utilities (`bg-primary`, `text-fg-secondary`, `border-line`). Change a variable on an element and
everything inside it follows:

```css
.billing-section {
  --fast-primary: #6d28d9;
}
```

The variables, their groups and the utilities that read them are listed in `llms-full.txt` (see
[AI coding assistants](ai-assistants.md)) and in `src/styles/tokens.css`.

## 3. A class on one element

A component that draws a single surface (`Button`, `Card`, `Avatar`, `Stat` ...) accepts `className` and merges it
last, with `cn()` (clsx and tailwind-merge), so your class wins over the component's own:

```tsx
<Button variant="primary" className="w-full">Save</Button>
```

- **Use the design system's utilities.** Tailwind's own palette, type, radius and shadow scales are switched off, so
  `bg-red-500` or `text-lg` produces nothing; use `bg-error-tint`, `text-body-sm` and the other token names.
- **An app that imports `styles.css` has no Tailwind of its own.** A utility the components do not already use is
  not in the stylesheet. Write the CSS yourself, or run Tailwind 4 in the app with `foundation.css`
  (see [Theme, branding and tokens](theming.md#an-app-that-runs-its-own-tailwind-4)).
- **Compositions take no `className`.** A component that owns its layout (form fields, dialogs, menus, the date
  picker) does not expose its inner parts: wrap it and place the wrapper.
- A component's props table in the [component reference](components.md) says whether it takes `className`, `style`
  and the attributes of the element it renders.

## 4. Variants

Variants are props (`variant`, `size`, `tone`), defined with [CVA](https://cva.style). The values are in the props
table and in the component's stories. A variant that does not exist is a type error, not a silent fallback.

## 5. State

Components mark their state with data attributes: `data-checked`, `data-disabled`, `data-highlighted`,
`data-popup-open`, `data-invalid`, `data-starting-style`, `data-ending-style`. A wrapper's CSS can target them,
and Tailwind reads them as variants (`data-checked:bg-primary`). Do not use them in tests: assert a state through
its ARIA attribute (see [Testing](testing.md)).

## 6. Composing

- **Wrap, do not fork.** A `PrimaryButton` that fixes two props and passes the rest is a three-line component.
- **Build your own with the same parts.** `cn()` and the tokens are exported; a custom component that uses them looks
  and themes like the rest. A component that needs the app's translations, routing or data belongs in the app.
- **Icons.** The icons are [lucide](https://lucide.dev); pass any React element as an `icon` prop.

## Animation

Components animate with CSS transitions and Base UI's `data-starting-style` / `data-ending-style` states. All motion
stops for a visitor who asks for reduced motion, through one rule in the stylesheet.
