# Next.js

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
