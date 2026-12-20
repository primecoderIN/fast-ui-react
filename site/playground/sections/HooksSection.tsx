import { useRef, useState } from "react";
import { Check, Copy, Keyboard, Pause, Play, RotateCcw } from "lucide-react";
import { Button, Dialog, Kbd, Stack, Tag, TextField } from "@/design-system";
import {
  useAppToast,
  useBreakpoint,
  useClickOutside,
  useClipboard,
  useColorScheme,
  useControllableState,
  useDebouncedCallback,
  useDebouncedValue,
  useDisclosure,
  useDocumentTitle,
  useElementSize,
  useHotkeys,
  useHover,
  useHydrated,
  useIntersectionObserver,
  useInterval,
  useLocalStorage,
  useMediaQuery,
  useMergedRefs,
  useOnline,
  usePrevious,
  useReducedMotion,
  useSessionStorage,
  useTheme,
  useThrottledValue,
  useTimeout,
  useToggle,
  useViewportSize,
  useWindowScroll,
} from "@/design-system/hooks";
import { DemoCard } from "../DemoCard";

export function HooksSection() {
  // Context, environment & media
  const theme = useTheme();
  const toast = useAppToast();
  const hydrated = useHydrated();
  const online = useOnline();
  const reducedMotion = useReducedMotion();
  const colorScheme = useColorScheme();
  const breakpoint = useBreakpoint();
  const isTouchPointer = useMediaQuery("(pointer: coarse)");
  const viewport = useViewportSize();
  const [scroll, scrollTo] = useWindowScroll();

  // Disclosure & controllable state
  const dialog = useDisclosure();
  const [step, setStep] = useControllableState<number>({ defaultValue: 1 });

  // Debounce, throttle, toggle & previous
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const throttledSearch = useThrottledValue(search, 250);
  const [committed, setCommitted] = useState("");
  const commitLater = useDebouncedCallback((value: string) => setCommitted(value), 400);
  const [viewMode, toggleViewMode] = useToggle(["cards", "table", "compact"] as const);
  const previousViewMode = usePrevious(viewMode);

  // Storage & clipboard
  const [savedNote, setSavedNote, removeSavedNote] = useLocalStorage(
    "fast-ui:playground-note",
    "Hello from localStorage",
  );
  const [sessionCount, setSessionCount, resetSessionCount] = useSessionStorage("fast-ui:playground-session-count", 0);
  const clipboard = useClipboard({ timeoutMs: 2000 });

  // Document title opt-in
  const [titleOverride, setTitleOverride] = useState(false);
  useDocumentTitle(
    titleOverride ? "Hooks Active — fast-ui-react Playground" : "Full Playground — @primecoderin/fast-ui-react",
    { restoreOnUnmount: true },
  );

  // Hotkeys, click outside & DOM observation
  const [shortcutCount, setShortcutCount] = useState(0);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const outsideRef = useClickOutside<HTMLDivElement>(() => setPopoverOpen(false), {
    enabled: popoverOpen,
    ignoreRefs: [triggerRef],
  });
  useHotkeys([["alt+h", () => setShortcutCount((n) => n + 1)]]);

  const measured = useElementSize<HTMLDivElement>();
  const hover = useHover<HTMLDivElement>();
  const visible = useIntersectionObserver<HTMLDivElement>({ threshold: 0.25 });
  const boxMergedRef = useMergedRefs<HTMLDivElement>(measured.ref, hover.ref, visible.ref);

  // Timers
  const [intervalRunning, setIntervalRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  useInterval(() => setElapsedSeconds((s) => s + 1), intervalRunning ? 1000 : null);

  const [timeoutMessage, setTimeoutMessage] = useState("Idle");
  const timeout = useTimeout(() => setTimeoutMessage("Completed after 1.5s"), 1500, { autoStart: false });

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <DemoCard
        title="Design System Context & Environment"
        description="Live values read from DesignSystemProvider and SSR-safe browser capability hooks."
        components={["useTheme", "useAppToast", "useHydrated", "useOnline", "useReducedMotion", "useColorScheme"]}
        entry="/hooks"
        docsId="guides-hooks--docs"
      >
        <Stack gap={4}>
          <div className="grid grid-cols-2 gap-2 rounded-md border border-line-subtle bg-faint p-3 text-caption sm:grid-cols-3">
            <div>
              <span className="block text-fg-secondary">themeMode</span>
              <code className="font-mono font-semibold text-fg">{theme.themeMode}</code>
            </div>
            <div>
              <span className="block text-fg-secondary">resolvedTheme</span>
              <code className="font-mono font-semibold text-fg">{theme.resolvedTheme}</code>
            </div>
            <div>
              <span className="block text-fg-secondary">direction</span>
              <code className="font-mono font-semibold text-fg">{theme.direction}</code>
            </div>
            <div>
              <span className="block text-fg-secondary">hydrated</span>
              <code className="font-mono font-semibold text-fg">{String(hydrated)}</code>
            </div>
            <div>
              <span className="block text-fg-secondary">online</span>
              <code className="font-mono font-semibold text-fg">{String(online)}</code>
            </div>
            <div>
              <span className="block text-fg-secondary">OS / motion</span>
              <code className="font-mono font-semibold text-fg">
                {colorScheme} / {reducedMotion ? "reduced" : "normal"}
              </code>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="small"
              onClick={() =>
                toast.success(`Active theme: ${theme.resolvedTheme} (${theme.direction.toUpperCase()})`, {
                  tone: "brand",
                })
              }
            >
              Toast current theme
            </Button>
            <Button variant="secondary" size="small" onClick={() => setTitleOverride((v) => !v)}>
              {titleOverride ? "Restore document.title" : "Preview useDocumentTitle"}
            </Button>
          </div>
        </Stack>
      </DemoCard>

      <DemoCard
        title="Disclosure & Controllable State"
        description="useDisclosure wires directly into Dialog, Drawer, Popover and CommandPalette via open / onOpenChange."
        components={["useDisclosure", "useControllableState"]}
        entry="/hooks"
        docsId="guides-hooks--docs"
      >
        <Stack gap={4}>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="small" onClick={dialog.onOpen}>
              Open Dialog
            </Button>
            <Button variant="secondary" size="small" onClick={dialog.onToggle}>
              Toggle ({dialog.open ? "open" : "closed"})
            </Button>
          </div>
          <Dialog
            open={dialog.open}
            onOpenChange={dialog.onOpenChange}
            title="Controlled by useDisclosure"
            description="Press Escape, click outside, or use the button below to close."
            actions={
              <Button variant="primary" size="small" onClick={dialog.onClose}>
                Done
              </Button>
            }
          >
            <p className="m-0 text-body-sm text-fg-secondary">
              Zero boilerplate: pass <code className="font-mono text-fg">open=&#123;dialog.open&#125;</code> and{" "}
              <code className="font-mono text-fg">onOpenChange=&#123;dialog.onOpenChange&#125;</code>.
            </p>
          </Dialog>
          <div className="flex flex-wrap items-center gap-2 border-t border-line-subtle pt-3">
            <span className="text-caption text-fg-secondary">Controllable counter:</span>
            <Button variant="secondary" size="small" onClick={() => setStep((s) => Math.max(1, s - 1))}>
              −
            </Button>
            <Tag tone="brand" size="small">
              Step {step}
            </Tag>
            <Button variant="secondary" size="small" onClick={() => setStep((s) => s + 1)}>
              +
            </Button>
          </div>
        </Stack>
      </DemoCard>

      <DemoCard
        title="Debounce, Throttle, Toggle & Previous"
        description="Rate-limit search inputs, cycle multi-state toggles, and compare with the previous value."
        components={["useDebouncedValue", "useDebouncedCallback", "useThrottledValue", "useToggle", "usePrevious"]}
        entry="/hooks"
        docsId="guides-hooks--docs"
      >
        <Stack gap={4}>
          <TextField
            label="Type rapidly to compare debounce vs throttle"
            placeholder="Try typing a filter query..."
            size="small"
            value={search}
            onValueChange={(next) => {
              setSearch(next);
              commitLater(next);
            }}
          />
          <div className="grid grid-cols-1 gap-1.5 rounded-md border border-line-subtle bg-faint p-3 text-caption sm:grid-cols-3">
            <div>
              <span className="block text-fg-secondary">Debounced (300ms)</span>
              <code className="font-mono text-fg">{debouncedSearch || "—"}</code>
            </div>
            <div>
              <span className="block text-fg-secondary">Throttled (250ms)</span>
              <code className="font-mono text-fg">{throttledSearch || "—"}</code>
            </div>
            <div>
              <span className="block text-fg-secondary">Callback (400ms)</span>
              <code className="font-mono text-fg">{committed || "—"}</code>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="small" onClick={() => commitLater.flush()}>
              Flush callback
            </Button>
            <Button variant="secondary" size="small" onClick={() => toggleViewMode()}>
              Cycle layout ({viewMode})
            </Button>
            <Tag tone="neutral" size="small">
              Previous: {previousViewMode ?? "none"}
            </Tag>
          </div>
        </Stack>
      </DemoCard>

      <DemoCard
        title="Web Storage & Clipboard"
        description="SSR-safe localStorage and sessionStorage with same-tab sync, plus Async Clipboard feedback."
        components={["useLocalStorage", "useSessionStorage", "useClipboard"]}
        entry="/hooks"
        docsId="guides-hooks--docs"
      >
        <Stack gap={4}>
          <TextField
            label="Persisted note (localStorage)"
            size="small"
            value={savedNote}
            onValueChange={setSavedNote}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="small" onClick={removeSavedNote}>
              Reset note
            </Button>
            <Button variant="secondary" size="small" onClick={() => setSessionCount((c) => c + 1)}>
              Session clicks: {sessionCount}
            </Button>
            <Button variant="secondary" size="small" onClick={resetSessionCount}>
              Clear session
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-line-subtle pt-3">
            <Button
              variant="primary"
              size="small"
              icon={clipboard.copied ? <Check /> : <Copy />}
              onClick={() => void clipboard.copy("import { useTheme } from '@primecoderin/fast-ui-react/hooks';")}
            >
              {clipboard.copied ? "Copied import!" : "Copy hooks import"}
            </Button>
            {clipboard.error ? <span className="text-danger-text text-caption">{clipboard.error.message}</span> : null}
          </div>
        </Stack>
      </DemoCard>

      <DemoCard
        title="Breakpoints, Media Queries, Viewport & Scroll"
        description="Tailwind 4 breakpoints (sm–2xl), custom media queries, live viewport dimensions and window scroll."
        components={["useBreakpoint", "useMediaQuery", "useViewportSize", "useWindowScroll", "useDocumentTitle"]}
        entry="/hooks"
        docsId="guides-hooks--docs"
      >
        <Stack gap={4}>
          <div className="grid grid-cols-2 gap-2 rounded-md border border-line-subtle bg-faint p-3 text-caption sm:grid-cols-4">
            <div>
              <span className="block text-fg-secondary">Breakpoint</span>
              <code className="font-mono font-semibold text-primary-text">{breakpoint.current}</code>
            </div>
            <div>
              <span className="block text-fg-secondary">Viewport</span>
              <code className="font-mono font-semibold text-fg">
                {viewport.width} × {viewport.height}
              </code>
            </div>
            <div>
              <span className="block text-fg-secondary">Scroll (x, y)</span>
              <code className="font-mono font-semibold text-fg">
                {scroll.x}, {scroll.y}
              </code>
            </div>
            <div>
              <span className="block text-fg-secondary">Coarse pointer</span>
              <code className="font-mono font-semibold text-fg">{String(isTouchPointer)}</code>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(["sm", "md", "lg", "xl", "2xl"] as const).map((bp) => (
              <Tag key={bp} tone={breakpoint[bp] ? "brand" : "neutral"} size="small">
                {bp}: {breakpoint[bp] ? "on" : "off"}
              </Tag>
            ))}
            <Button
              variant="secondary"
              size="small"
              className="ms-auto"
              onClick={() => scrollTo({ top: 0, behavior: "smooth" })}
            >
              Scroll to top
            </Button>
          </div>
        </Stack>
      </DemoCard>

      <DemoCard
        title="Hotkeys, Click Outside, DOM Geometry & Timers"
        description="Global shortcuts, outside clicks, ResizeObserver, hover, IntersectionObserver, merged refs and timers."
        components={[
          "useHotkeys",
          "useClickOutside",
          "useElementSize",
          "useHover",
          "useIntersectionObserver",
          "useMergedRefs",
          "useInterval",
          "useTimeout",
        ]}
        entry="/hooks"
        docsId="guides-hooks--docs"
      >
        <Stack gap={4}>
          <div className="flex flex-wrap items-center gap-2 text-caption text-fg-secondary">
            <Keyboard aria-hidden="true" className="size-4 text-primary-text" />
            <span>
              Press <Kbd>Alt</Kbd> + <Kbd>H</Kbd> outside inputs:
            </span>
            <Tag tone="brand" size="small">
              {shortcutCount} triggers
            </Tag>
            <Button ref={triggerRef} variant="secondary" size="small" onClick={() => setPopoverOpen((o) => !o)}>
              {popoverOpen ? "Close outside-click box" : "Open outside-click box"}
            </Button>
          </div>

          {popoverOpen ? (
            <div
              ref={outsideRef}
              className="rounded-md border border-primary bg-primary-light p-3 text-caption text-fg"
            >
              Click anywhere outside this box (or press the toggle button) to dismiss it via{" "}
              <code className="font-mono">useClickOutside</code>.
            </div>
          ) : null}

          <div
            ref={boxMergedRef}
            className={
              hover.hovered
                ? "rounded-md border border-primary bg-primary-light/60 p-3 text-caption transition-colors"
                : "rounded-md border border-line bg-subtle p-3 text-caption transition-colors"
            }
          >
            <div className="flex flex-wrap gap-3 font-mono text-fg">
              <span>
                size: {Math.round(measured.width)}×{Math.round(measured.height)}px
              </span>
              <span>hovered: {String(hover.hovered)}</span>
              <span>visible: {String(visible.isIntersecting)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-line-subtle pt-3">
            <Button
              variant="secondary"
              size="small"
              icon={intervalRunning ? <Pause /> : <Play />}
              onClick={() => setIntervalRunning((r) => !r)}
            >
              {intervalRunning ? "Pause" : "Start"} ({elapsedSeconds}s)
            </Button>
            <Button
              variant="secondary"
              size="small"
              icon={<RotateCcw />}
              onClick={() => {
                setIntervalRunning(false);
                setElapsedSeconds(0);
              }}
            >
              Reset
            </Button>
            <Button
              variant="secondary"
              size="small"
              onClick={() => {
                setTimeoutMessage("Running...");
                timeout.start();
              }}
            >
              Run 1.5s timeout
            </Button>
            <Tag tone={timeout.isPending ? "brand" : "neutral"} size="small">
              {timeoutMessage}
            </Tag>
          </div>
        </Stack>
      </DemoCard>
    </div>
  );
}
