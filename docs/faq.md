# Troubleshooting and FAQ

## The components have no styles

Import the stylesheet once, at the app's entry: `import "@primecoderin/fast-ui-react/styles.css";`. An app that runs its
own Tailwind 4 imports `foundation.css` instead and lets its Tailwind scan the package: see
[Theme, branding and tokens](theming.md#an-app-that-runs-its-own-tailwind-4).

## `bg-red-500` or `text-lg` produces nothing

Intended. The package switches Tailwind's own palette, type, radius and shadow scales off in favour of the design
tokens (`bg-primary`, `text-fg-secondary`, `border-line`). An app that imports `styles.css` has no Tailwind of
its own; the utilities that exist are the ones the components use. Add the app's own CSS or run Tailwind 4 yourself
(see above).

## "You're importing a component that needs `useState`" (Next.js)

The component modules start with `"use client"`, so a Server Component can import them as it imports any Client
Component. If the message names the app's own file, that file uses a hook or an event handler and needs
`"use client"` itself. See [Next.js](nextjs.md).

## "Cannot find module `react-hook-form`" (or `recharts`, `@tiptap/react`)

Each belongs to an entry of its own and is an optional peer dependency. Install what the entry needs:
`@primecoderin/fast-ui-react/forms` needs `react-hook-form`, `/charts` needs `recharts`, `/editor` the four TipTap
packages. The table is in [Getting started](getting-started.md).

## The font is not Inter, or the page has no font

Check that `styles.css` is imported and that a Content-Security-Policy allows `font-src 'self'`. If the app sets
another font with `createTheme`, Inter is not downloaded at all. See [Theme, branding and tokens](theming.md).

## Inline styles are blocked by my Content-Security-Policy

`DesignSystemProvider` takes a `nonce` for the `<style>` element it writes. See the CSP section of
[Theme, branding and tokens](theming.md#a-content-security-policy-nonce).

## Can I use it without a provider?

Render `DesignSystemProvider` once at the root: it sets the theme and direction on `<html>`, applies branding and
hosts the toaster and tooltip delay. Components outside it lose that, and `toast` has nowhere to show.

## Can I use my own brand colour?

Yes: `createTheme` and tenant branding; see [Theme, branding and tokens](theming.md).

## Does it work with TypeScript's `exactOptionalPropertyTypes`?

Yes. Optional props are declared `| undefined`, so passing `undefined` is allowed under that option (a unit test
checks every optional property in the source).

## Which React versions?

React 19 only. The build uses the React Compiler, which imports `react/compiler-runtime`.

## Can I use it with Vue, Svelte or Angular?

No. It is a React library.

## A test cannot find a component

Components expose accessible roles and names, so query by role and name rather than by class. The
[testing guide](testing.md) shows each component's selectors with Playwright examples.

## Where do I report a bug or ask for a component?

Open an issue (templates for both are provided). For a component, say what the other libraries call it and what it
must do; see also the [roadmap](https://github.com/primecoderIN/fast-ui-react/blob/master/ROADMAP.md) for what is planned.
