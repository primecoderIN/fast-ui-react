# Hooks

`@primecoderin/fast-ui-react/hooks` ships 29 zero-dependency, React 19 and SSR-safe hooks for design system context,
overlay disclosures, debouncing, Web Storage, clipboard, responsive breakpoints, keyboard shortcuts, DOM measurement
and timers.

```tsx
import { useDisclosure, useDebouncedValue, useHotkeys, useTheme } from "@primecoderin/fast-ui-react/hooks";
```

Nothing extra needs to be installed — the `/hooks` entry never pulls in `react-hook-form`, `recharts` or TipTap, and
every module is emitted individually so bundlers tree-shake unused hooks away. Every hook module starts with
`"use client"` for Next.js App Router compatibility.

## SSR and hydration safety

Hooks that read browser APIs (`useMediaQuery`, `useBreakpoint`, `useReducedMotion`, `useColorScheme`, `useOnline`,
`useLocalStorage`, `useSessionStorage`, `useViewportSize`, `useWindowScroll`, `useHydrated`) use React's
`useSyncExternalStore` with deterministic server snapshots. Server rendering and the initial client hydration pass
always match, then live browser state synchronises immediately after hydration with zero hydration warnings.

## Design system context and feedback

| Hook            | Returns                                                             | Purpose                                                                                                   |
| --------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `useTheme()`    | `{ themeMode, resolvedTheme, direction, branding, insideProvider }` | Reads live settings from the nearest `DesignSystemProvider` (resolves `"system"` via `useColorScheme()`). |
| `useAppToast()` | `{ success, error, warning, info }`                                 | Raises toasts through `DesignSystemProvider`'s toaster (also exported from the main entry).               |

```tsx
import { useTheme } from "@primecoderin/fast-ui-react/hooks";

const ThemeStatus = () => {
  const { resolvedTheme, direction } = useTheme();
  return (
    <span>
      {resolvedTheme} · {direction.toUpperCase()}
    </span>
  );
};
```

## State and UI ergonomics

| Hook                   | Signature                                                         | Purpose                                                                                                 |
| ---------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `useDisclosure`        | `(options?) => { open, onOpen, onClose, onToggle, onOpenChange }` | Manages open/close state aligned with `Dialog`, `Drawer`, `Popover`, `CommandPalette` and `Popconfirm`. |
| `useControllableState` | `({ value?, defaultValue, onValueChange? }) => [value, setValue]` | Supports controlled and uncontrolled modes in custom components.                                        |
| `useDebouncedValue`    | `(value, delayMs) => debouncedValue`                              | Delays propagating rapid changes such as search queries.                                                |
| `useDebouncedCallback` | `(callback, delayMs) => fn` (with `.cancel()` and `.flush()`)     | Debounces an imperative callback and cleans up on unmount.                                              |
| `useThrottledValue`    | `(value, intervalMs) => throttledValue`                           | Limits update frequency while preserving the final trailing value.                                      |
| `useToggle`            | `(initialOrOptions?) => [value, toggle]`                          | Flips a boolean or cycles through an ordered tuple of values.                                           |
| `usePrevious`          | `(value) => previousValue \| undefined`                           | Returns the previous distinct value without reading refs during render.                                 |

```tsx
import { Button, Dialog } from "@primecoderin/fast-ui-react";
import { useDisclosure } from "@primecoderin/fast-ui-react/hooks";

const DeleteConfirmation = () => {
  const dialog = useDisclosure();
  return (
    <>
      <Button variant="destructive" onClick={dialog.onOpen}>
        Delete project
      </Button>
      <Dialog
        open={dialog.open}
        onOpenChange={dialog.onOpenChange}
        title="Delete project?"
        actions={
          <Button variant="secondary" onClick={dialog.onClose}>
            Cancel
          </Button>
        }
      >
        This action cannot be undone.
      </Dialog>
    </>
  );
};
```

## Storage and clipboard

| Hook                | Signature                                                         | Purpose                                                                  |
| ------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `useLocalStorage`   | `(key, defaultValue, options?) => [value, setValue, removeValue]` | Persists JSON values in `localStorage` with same-tab and cross-tab sync. |
| `useSessionStorage` | `(key, defaultValue, options?) => [value, setValue, removeValue]` | Persists JSON values in `sessionStorage` with same-tab sync.             |
| `useClipboard`      | `(options?) => { copy, copied, error, reset }`                    | Copies text via the Async Clipboard API with timed `copied` feedback.    |

```tsx
import { Button } from "@primecoderin/fast-ui-react";
import { useClipboard, useLocalStorage } from "@primecoderin/fast-ui-react/hooks";

const InviteShare = ({ inviteUrl }: { inviteUrl: string }) => {
  const { copy, copied } = useClipboard({ timeoutMs: 2000 });
  const [compact, setCompact] = useLocalStorage("ui:compact", false);

  return (
    <div>
      <Button onClick={() => void copy(inviteUrl)}>{copied ? "Copied" : "Copy link"}</Button>
      <Button variant="secondary" onClick={() => setCompact((v) => !v)}>
        {compact ? "Comfortable view" : "Compact view"}
      </Button>
    </div>
  );
};
```

## Responsive, media and browser state

| Hook               | Signature                                                   | Purpose                                                                                                  |
| ------------------ | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `useMediaQuery`    | `(query, serverValue?) => boolean`                          | Live CSS media query matching via `window.matchMedia`.                                                   |
| `useBreakpoint`    | `(serverBreakpoint?) => { current, sm, md, lg, xl, "2xl" }` | Tracks Tailwind CSS 4 default breakpoints (`40rem` to `96rem`), re-rendering only on boundary crossings. |
| `useReducedMotion` | `(serverValue?) => boolean`                                 | Reads `(prefers-reduced-motion: reduce)`.                                                                |
| `useColorScheme`   | `(serverValue?) => "light" \| "dark"`                       | Reads the OS colour scheme preference.                                                                   |
| `useOnline`        | `() => boolean`                                             | Tracks `navigator.onLine` and browser `online`/`offline` events.                                         |
| `useDocumentTitle` | `(title, { restoreOnUnmount? }?) => void`                   | Updates `document.title` safely in the browser.                                                          |

## DOM, geometry, scroll and input events

| Hook                      | Signature                                      | Purpose                                                                                               |
| ------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `useHotkeys`              | `(hotkeys, options?) => void`                  | Registers global shortcuts (`"mod+k"`, `"ctrl+shift+p"`, `"Escape"`, `"?"`); skips inputs by default. |
| `useClickOutside`         | `(handler, { enabled?, ignoreRefs? }?) => ref` | Fires when `mousedown` or `touchstart` lands outside the attached element.                            |
| `useElementSize`          | `() => { ref, width, height }`                 | Measures border-box dimensions with `ResizeObserver` via a callback ref.                              |
| `useViewportSize`         | `() => { width, height }`                      | Tracks `window.innerWidth` and `window.innerHeight`.                                                  |
| `useIntersectionObserver` | `(options?) => { ref, entry, isIntersecting }` | Tracks viewport or container visibility, with optional `freezeOnceVisible`.                           |
| `useWindowScroll`         | `() => [{ x, y }, scrollTo]`                   | Tracks window scroll offset and exposes a safe `scrollTo` helper.                                     |
| `useHover`                | `() => { ref, hovered }`                       | Tracks pointer hover state (`mouseenter` / `mouseleave`) via a callback ref.                          |
| `useMergedRefs`           | `(...refs) => RefCallback`                     | Combines object refs, callback refs and React 19 cleanup refs into one ref.                           |

```tsx
import { CommandPalette } from "@primecoderin/fast-ui-react";
import { useDisclosure, useHotkeys } from "@primecoderin/fast-ui-react/hooks";

const GlobalCommandPalette = () => {
  const palette = useDisclosure();
  useHotkeys([["mod+k", () => palette.onToggle()]]);

  return (
    <CommandPalette
      open={palette.open}
      onOpenChange={palette.onOpenChange}
      groups={[]}
      labels={{ title: "Command palette", placeholder: "Search commands...", noResults: "No matches" }}
    />
  );
};
```

## Timers and hydration

| Hook          | Signature                                                                     | Purpose                                                                                              |
| ------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `useHydrated` | `() => boolean`                                                               | Returns `false` on server and during hydration, then `true` on the client.                           |
| `useInterval` | `(callback, delayMs \| null) => void`                                         | Declarative `setInterval` that pauses when `delayMs` is `null` and always calls the latest callback. |
| `useTimeout`  | `(callback, delayMs \| null, { autoStart? }?) => { start, clear, isPending }` | Declarative or imperative `setTimeout` with clean unmount cancellation.                              |

See [Getting started](getting-started.md) for installation and [Theme, branding and tokens](theming.md) for configuring
`DesignSystemProvider`.
