# Next.js

The package works in the App Router and the Pages Router, with Turbopack or webpack. Every component module is
marked `"use client"`, so a Server Component imports components directly; the pure helpers (`createTheme`,
`cn`, `FAST_ICONS`, `TOKEN_NAMES`) are not, so a Server Component can call them too:

```tsx
// app/layout.tsx: a Server Component
import type { ReactNode } from "react";
import "@primecoderin/fast-ui-react/styles.css";
import { createTheme, DesignSystemProvider } from "@primecoderin/fast-ui-react";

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
  left. Without the steps below, the provider sets `data-theme` and the theme's `<style>` when the page hydrates,
  so until then the page shows the default light theme and colours.

## No flash of the wrong theme

The server knows the user's choice if the app keeps it in a cookie. Render it on `<html>`, and render the theme's
stylesheet in `<head>` under the id the provider uses; the provider then finds both already right and changes
nothing when it hydrates:

```tsx
// app/layout.tsx
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { createTheme, DesignSystemProvider, THEME_STYLE_ID } from "@primecoderin/fast-ui-react";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const mode = (await cookies()).get("theme")?.value === "dark" ? "dark" : "light";
  const theme = createTheme(await loadTenantTheme()); // the app's own loader: the tenant's ThemeDefinition
  return (
    <html lang="en" dir="ltr" data-theme={mode}>
      <head>
        <style id={THEME_STYLE_ID} dangerouslySetInnerHTML={{ __html: theme.css }} />
      </head>
      <body>
        <DesignSystemProvider themeMode={mode} direction="ltr" theme={theme}>
          {children}
        </DesignSystemProvider>
      </body>
    </html>
  );
}
```

`theme.css` is safe to write into the page: `createTheme` keeps only known token names and drops any value that
could leave its declaration (see [Theme, branding and tokens](theming.md)). Under a nonce-based
Content-Security-Policy, give the `<style>` the same `nonce` as the provider. For `themeMode="system"`, the server
cannot know the system's setting; a small inline script in `<head>` (with the nonce) can set `data-theme` from
`matchMedia("(prefers-color-scheme: dark)")` before the first paint.

- **In the Pages Router**, import the stylesheet and wrap the app in the provider in `pages/_app.tsx`.
