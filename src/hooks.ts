// Zero-dependency, React 19 and SSR-safe hooks entry (`@primecoderin/fast-ui-react/hooks`).
// Keeps hook modules tree-shakable and completely isolated from optional peers (react-hook-form, recharts, TipTap).

// Design system context & feedback
export { useAppToast, type AppToast, type ToastOptions } from "./hooks/useAppToast";
export { useTheme, type ThemeContextValue } from "./hooks/useTheme";

// State & UI ergonomics
export { useControllableState, type UseControllableStateOptions } from "./hooks/useControllableState";
export { useDebouncedCallback, type DebouncedCallback } from "./hooks/useDebouncedCallback";
export { useDebouncedValue } from "./hooks/useDebouncedValue";
export { useDisclosure, type UseDisclosureOptions, type UseDisclosureReturn } from "./hooks/useDisclosure";
export { usePrevious } from "./hooks/usePrevious";
export { useThrottledValue } from "./hooks/useThrottledValue";
export { useToggle } from "./hooks/useToggle";

// Storage & clipboard
export { useClipboard, type UseClipboardOptions, type UseClipboardReturn } from "./hooks/useClipboard";
export { useLocalStorage, type UseStorageOptions } from "./hooks/useLocalStorage";
export { useSessionStorage } from "./hooks/useSessionStorage";

// Responsive, media & browser state
export { useBreakpoint, type BreakpointName, type BreakpointState } from "./hooks/useBreakpoint";
export { useColorScheme } from "./hooks/useColorScheme";
export { useDocumentTitle, type UseDocumentTitleOptions } from "./hooks/useDocumentTitle";
export { useMediaQuery } from "./hooks/useMediaQuery";
export { useOnline } from "./hooks/useOnline";
export { useReducedMotion } from "./hooks/useReducedMotion";

// DOM, geometry, scroll & input events
export { useClickOutside, type UseClickOutsideOptions } from "./hooks/useClickOutside";
export { useElementSize, type ElementSize, type UseElementSizeReturn } from "./hooks/useElementSize";
export { useHotkeys, type HotkeyItem, type UseHotkeysOptions } from "./hooks/useHotkeys";
export { useHover, type UseHoverReturn } from "./hooks/useHover";
export {
  useIntersectionObserver,
  type UseIntersectionObserverOptions,
  type UseIntersectionObserverReturn,
} from "./hooks/useIntersectionObserver";
export { useMergedRefs } from "./hooks/useMergedRefs";
export { useViewportSize, type ViewportSize } from "./hooks/useViewportSize";
export { useWindowScroll, type ScrollToWindow, type WindowScrollPosition } from "./hooks/useWindowScroll";

// Timers & hydration
export { useHydrated } from "./hooks/useHydrated";
export { useInterval } from "./hooks/useInterval";
export { useTimeout, type UseTimeoutOptions, type UseTimeoutReturn } from "./hooks/useTimeout";
