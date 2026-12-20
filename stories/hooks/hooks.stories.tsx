import { useCallback, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button, Card, Dialog, Stack, Tag, TextField, Typography } from "@/design-system";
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

const meta = {
  title: "Hooks/Overview",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Reads live theme, direction, hydration and browser capability hooks inside `DesignSystemProvider`. */
export const ThemeAndEnvironment: Story = {
  render: function Render() {
    const theme = useTheme();
    const hydrated = useHydrated();
    const online = useOnline();
    const reducedMotion = useReducedMotion();
    const colorScheme = useColorScheme();
    const toast = useAppToast();

    return (
      <Card padding="large" className="max-w-lg">
        <Stack gap={4}>
          <Typography variant="h3">Theme and Environment</Typography>
          <dl className="grid grid-cols-2 gap-2 text-body-sm">
            <dt className="text-fg-secondary">Theme mode</dt>
            <dd data-testid="theme-mode" className="font-mono text-fg">
              {theme.themeMode}
            </dd>
            <dt className="text-fg-secondary">Resolved theme</dt>
            <dd data-testid="resolved-theme" className="font-mono text-fg">
              {theme.resolvedTheme}
            </dd>
            <dt className="text-fg-secondary">Direction</dt>
            <dd data-testid="direction" className="font-mono text-fg">
              {theme.direction}
            </dd>
            <dt className="text-fg-secondary">Inside provider</dt>
            <dd data-testid="inside-provider" className="font-mono text-fg">
              {String(theme.insideProvider)}
            </dd>
            <dt className="text-fg-secondary">Hydrated</dt>
            <dd data-testid="hydrated" className="font-mono text-fg">
              {String(hydrated)}
            </dd>
            <dt className="text-fg-secondary">Online</dt>
            <dd data-testid="online" className="font-mono text-fg">
              {String(online)}
            </dd>
            <dt className="text-fg-secondary">Reduced motion</dt>
            <dd data-testid="reduced-motion" className="font-mono text-fg">
              {String(reducedMotion)}
            </dd>
            <dt className="text-fg-secondary">OS colour scheme</dt>
            <dd data-testid="color-scheme" className="font-mono text-fg">
              {colorScheme}
            </dd>
          </dl>
          <Button variant="secondary" size="small" onClick={() => toast.info("Hooks entry toast")}>
            Trigger toast
          </Button>
        </Stack>
      </Card>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId("inside-provider")).toHaveTextContent("true");
    await expect(canvas.getByTestId("hydrated")).toHaveTextContent("true");
    await expect(canvas.getByTestId("online")).toHaveTextContent("true");
    await expect(["light", "dark"]).toContain(canvas.getByTestId("resolved-theme").textContent);
    await expect(["ltr", "rtl"]).toContain(canvas.getByTestId("direction").textContent);
  },
};

/** Drives `Dialog` directly with `useDisclosure` and tests uncontrolled + controlled `useControllableState`. */
export const DisclosureAndControllable: Story = {
  render: function Render() {
    const [events, setEvents] = useState(0);
    const dialog = useDisclosure({
      onOpen: () => setEvents((n) => n + 1),
      onClose: () => setEvents((n) => n + 1),
    });

    const [uncontrolledStep, setUncontrolledStep] = useControllableState<number>({ defaultValue: 1 });
    const [externalValue, setExternalValue] = useState("alpha");
    const [controlledValue, setControlledValue] = useControllableState<string>({
      value: externalValue,
      defaultValue: "alpha",
      onValueChange: setExternalValue,
    });

    return (
      <Card padding="large" className="max-w-lg">
        <Stack gap={4}>
          <Typography variant="h3">Disclosure and Controllable State</Typography>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="small" onClick={dialog.onOpen}>
              Open dialog
            </Button>
            <Button variant="secondary" size="small" onClick={dialog.onToggle}>
              Toggle dialog
            </Button>
            <Tag tone="neutral" size="small">
              Transitions: <span data-testid="disclosure-events">{events}</span>
            </Tag>
          </div>

          <Dialog
            open={dialog.open}
            onOpenChange={dialog.onOpenChange}
            title="Disclosure dialog"
            description="Opened via useDisclosure()."
            actions={
              <Button variant="secondary" size="small" onClick={dialog.onClose}>
                Close dialog
              </Button>
            }
          >
            <Typography variant="body">Dialog body content.</Typography>
          </Dialog>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="small" onClick={() => setUncontrolledStep((s) => s + 1)}>
              Increment uncontrolled
            </Button>
            <span data-testid="uncontrolled-val" className="font-mono text-body-sm text-fg">
              {uncontrolledStep}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="small"
              onClick={() => setControlledValue(controlledValue === "alpha" ? "beta" : "alpha")}
            >
              Switch controlled
            </Button>
            <span data-testid="controlled-val" className="font-mono text-body-sm text-fg">
              {controlledValue}
            </span>
          </div>
        </Stack>
      </Card>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    await waitFor(() => expect(body.getByRole("dialog")).toBeVisible());
    await expect(canvas.getByTestId("disclosure-events")).toHaveTextContent("1");

    await userEvent.click(body.getByRole("button", { name: "Close dialog" }));
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    await expect(canvas.getByTestId("disclosure-events")).toHaveTextContent("2");

    await userEvent.click(canvas.getByRole("button", { name: "Increment uncontrolled" }));
    await expect(canvas.getByTestId("uncontrolled-val")).toHaveTextContent("2");

    await userEvent.click(canvas.getByRole("button", { name: "Switch controlled" }));
    await expect(canvas.getByTestId("controlled-val")).toHaveTextContent("beta");
  },
};

/** Tests `useDebouncedValue`, `useDebouncedCallback` (`.flush()` and `.cancel()`), `useThrottledValue`, `useToggle` and `usePrevious`. */
export const DebounceThrottleTogglePrevious: Story = {
  render: function Render() {
    const [query, setQuery] = useState("");
    const debouncedQuery = useDebouncedValue(query, 80);
    const throttledQuery = useThrottledValue(query, 60);

    const [flushed, setFlushed] = useState("");
    const commitSearch = useDebouncedCallback((text: string) => {
      setFlushed(text);
    }, 120);

    const [flag, toggleFlag] = useToggle(false);
    const [sortOrder, cycleSort] = useToggle(["asc", "desc", "none"] as const);
    const previousSort = usePrevious(sortOrder);

    return (
      <Card padding="large" className="max-w-lg">
        <Stack gap={4}>
          <Typography variant="h3">Debounce, Throttle, Toggle and Previous</Typography>
          <TextField
            label="Search query"
            value={query}
            onValueChange={(next) => {
              setQuery(next);
              commitSearch(next);
            }}
          />
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="small" onClick={() => commitSearch.flush()}>
              Flush callback
            </Button>
            <Button variant="secondary" size="small" onClick={() => commitSearch.cancel()}>
              Cancel callback
            </Button>
          </div>
          <dl className="grid grid-cols-2 gap-1.5 text-body-sm">
            <dt className="text-fg-secondary">Debounced value</dt>
            <dd data-testid="debounced-val" className="font-mono text-fg">
              {debouncedQuery || "—"}
            </dd>
            <dt className="text-fg-secondary">Throttled value</dt>
            <dd data-testid="throttled-val" className="font-mono text-fg">
              {throttledQuery || "—"}
            </dd>
            <dt className="text-fg-secondary">Callback output</dt>
            <dd data-testid="callback-val" className="font-mono text-fg">
              {flushed || "—"}
            </dd>
          </dl>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="small" onClick={() => toggleFlag()}>
              Toggle boolean
            </Button>
            <span data-testid="bool-toggle" className="font-mono text-body-sm text-fg">
              {String(flag)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="small" onClick={() => cycleSort()}>
              Cycle sort
            </Button>
            <span data-testid="sort-current" className="font-mono text-body-sm text-fg">
              {sortOrder}
            </span>
            <span data-testid="sort-prev" className="font-mono text-body-sm text-fg-secondary">
              prev:{previousSort ?? "none"}
            </span>
          </div>
        </Stack>
      </Card>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Search query");

    await userEvent.type(input, "fast");
    await userEvent.click(canvas.getByRole("button", { name: "Flush callback" }));
    await expect(canvas.getByTestId("callback-val")).toHaveTextContent("fast");

    await waitFor(() => expect(canvas.getByTestId("debounced-val")).toHaveTextContent("fast"));
    await waitFor(() => expect(canvas.getByTestId("throttled-val")).toHaveTextContent("fast"));

    await userEvent.click(canvas.getByRole("button", { name: "Toggle boolean" }));
    await expect(canvas.getByTestId("bool-toggle")).toHaveTextContent("true");

    await expect(canvas.getByTestId("sort-current")).toHaveTextContent("asc");
    await userEvent.click(canvas.getByRole("button", { name: "Cycle sort" }));
    await expect(canvas.getByTestId("sort-current")).toHaveTextContent("desc");
    await expect(canvas.getByTestId("sort-prev")).toHaveTextContent("prev:asc");
  },
};

/** Same-tab sync across two `useLocalStorage` hooks, plus `useSessionStorage` and `useClipboard`. */
export const StorageAndClipboard: Story = {
  render: function Render() {
    const [note, setNote, removeNote] = useLocalStorage("fast-ui:story-note", "default");
    const [syncedNote] = useLocalStorage("fast-ui:story-note", "default");
    const [draft, setDraft, removeDraft] = useSessionStorage("fast-ui:story-draft", 0);
    const clipboard = useClipboard({ timeoutMs: 1500 });

    return (
      <Card padding="large" className="max-w-lg">
        <Stack gap={4}>
          <Typography variant="h3">Storage and Clipboard</Typography>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="small" onClick={() => setNote("saved-value")}>
              Save localStorage
            </Button>
            <Button variant="secondary" size="small" onClick={removeNote}>
              Remove localStorage
            </Button>
          </div>
          <div className="text-body-sm text-fg">
            Reader A: <code data-testid="ls-a">{note}</code> · Reader B: <code data-testid="ls-b">{syncedNote}</code>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="small" onClick={() => setDraft((n) => n + 1)}>
              Increment sessionStorage
            </Button>
            <Button variant="secondary" size="small" onClick={removeDraft}>
              Reset sessionStorage
            </Button>
            <code data-testid="ss-val" className="text-body-sm text-fg">
              {draft}
            </code>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="small"
              onClick={() => {
                void clipboard.copy("npm install @primecoderin/fast-ui-react");
              }}
            >
              Copy command
            </Button>
            <span data-testid="clip-status" className="text-body-sm text-fg-secondary">
              {clipboard.copied ? "copied" : clipboard.error ? "denied" : "idle"}
            </span>
          </div>
        </Stack>
      </Card>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("button", { name: "Remove localStorage" }));
    await expect(canvas.getByTestId("ls-a")).toHaveTextContent("default");
    await expect(canvas.getByTestId("ls-b")).toHaveTextContent("default");

    await userEvent.click(canvas.getByRole("button", { name: "Save localStorage" }));
    await expect(canvas.getByTestId("ls-a")).toHaveTextContent("saved-value");
    await expect(canvas.getByTestId("ls-b")).toHaveTextContent("saved-value");
    await userEvent.click(canvas.getByRole("button", { name: "Remove localStorage" }));

    await userEvent.click(canvas.getByRole("button", { name: "Reset sessionStorage" }));
    await userEvent.click(canvas.getByRole("button", { name: "Increment sessionStorage" }));
    await expect(canvas.getByTestId("ss-val")).toHaveTextContent("1");
    await userEvent.click(canvas.getByRole("button", { name: "Reset sessionStorage" }));
  },
};

/** Tests `useMediaQuery`, `useBreakpoint`, `useViewportSize`, `useWindowScroll` and `useDocumentTitle`. */
export const ResponsiveViewportAndTitle: Story = {
  render: function Render() {
    const [customTitle, setCustomTitle] = useState("Fast UI Hooks Demo");
    useDocumentTitle(customTitle, { restoreOnUnmount: true });
    const wide = useMediaQuery("(min-width: 1px)");
    const bp = useBreakpoint();
    const viewport = useViewportSize();
    const [scroll, scrollTo] = useWindowScroll();

    return (
      <Card padding="large" className="max-w-lg">
        <Stack gap={4}>
          <Typography variant="h3">Media Query, Breakpoint, Viewport and Scroll</Typography>
          <dl className="grid grid-cols-2 gap-1.5 text-body-sm">
            <dt className="text-fg-secondary">min-width: 1px</dt>
            <dd data-testid="mq-match" className="font-mono text-fg">
              {String(wide)}
            </dd>
            <dt className="text-fg-secondary">Breakpoint</dt>
            <dd data-testid="bp-current" className="font-mono text-fg">
              {bp.current}
            </dd>
            <dt className="text-fg-secondary">Viewport</dt>
            <dd data-testid="viewport-size" className="font-mono text-fg">
              {viewport.width}x{viewport.height}
            </dd>
            <dt className="text-fg-secondary">Window scroll</dt>
            <dd data-testid="scroll-pos" className="font-mono text-fg">
              {scroll.x},{scroll.y}
            </dd>
          </dl>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="small" onClick={() => setCustomTitle("Updated Page Title")}>
              Update title
            </Button>
            <Button variant="secondary" size="small" onClick={() => scrollTo({ top: 0, left: 0 })}>
              Scroll to top
            </Button>
          </div>
        </Stack>
      </Card>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId("mq-match")).toHaveTextContent("true");
    await expect(["base", "sm", "md", "lg", "xl", "2xl"]).toContain(canvas.getByTestId("bp-current").textContent);
    await waitFor(() => expect(canvas.getByTestId("viewport-size").textContent).not.toBe("0x0"));

    await userEvent.click(canvas.getByRole("button", { name: "Update title" }));
    await waitFor(() => expect(document.title).toBe("Updated Page Title"));
  },
};

/** Tests `useHotkeys`, `useClickOutside`, `useElementSize`, `useHover`, `useIntersectionObserver` and `useMergedRefs`. */
export const HotkeysClickOutsideAndDom: Story = {
  render: function Render() {
    const [hotkeyHits, setHotkeyHits] = useState(0);
    const [panelOpen, setPanelOpen] = useState(true);
    const [inputText, setInputText] = useState("");
    const [callbackRefAttached, setCallbackRefAttached] = useState(false);

    useHotkeys([["shift+k", () => setHotkeyHits((n) => n + 1)]]);

    const outsideRef = useClickOutside<HTMLDivElement>(() => setPanelOpen(false), { enabled: panelOpen });
    const size = useElementSize<HTMLDivElement>();
    const hover = useHover<HTMLDivElement>();
    const intersection = useIntersectionObserver<HTMLDivElement>({ threshold: 0 });
    const objectRef = useRef<HTMLDivElement | null>(null);

    const onCallbackRef = useCallback((node: HTMLDivElement | null) => {
      setCallbackRefAttached(node !== null);
    }, []);

    const mergedRef = useMergedRefs<HTMLDivElement>(
      outsideRef,
      size.ref,
      hover.ref,
      intersection.ref,
      objectRef,
      onCallbackRef,
    );

    return (
      <Card padding="large" className="max-w-lg">
        <Stack gap={4}>
          <Typography variant="h3">Hotkeys, Click Outside and DOM Hooks</Typography>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="small" onClick={() => setPanelOpen(true)}>
              Outside button
            </Button>
            <Tag tone="neutral" size="small">
              Hotkey hits: <span data-testid="hotkey-hits">{hotkeyHits}</span>
            </Tag>
            <Tag tone="neutral" size="small">
              Panel: <span data-testid="panel-state">{panelOpen ? "open" : "closed"}</span>
            </Tag>
          </div>

          <TextField label="Editable input (ignores shortcut)" value={inputText} onValueChange={setInputText} />

          <div
            ref={mergedRef}
            data-testid="observed-box"
            className="rounded-md border border-line bg-subtle p-4 text-body-sm text-fg"
          >
            <div>
              Size:{" "}
              <span data-testid="box-size">
                {Math.round(size.width)}x{Math.round(size.height)}
              </span>
            </div>
            <div>
              Hovered: <span data-testid="box-hover">{String(hover.hovered)}</span>
            </div>
            <div>
              Intersecting: <span data-testid="box-intersect">{String(intersection.isIntersecting)}</span>
            </div>
            <div>
              Callback ref: <span data-testid="box-ref">{String(callbackRefAttached)}</span>
            </div>
          </div>
        </Stack>
      </Card>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Trigger global shortcut outside editable input.
    await userEvent.keyboard("{Shift>}k{/Shift}");
    await expect(canvas.getByTestId("hotkey-hits")).toHaveTextContent("1");

    // Focus an editable input: shortcut must NOT fire while typing in it.
    const input = canvas.getByLabelText("Editable input (ignores shortcut)");
    await userEvent.click(input);
    await userEvent.keyboard("{Shift>}K{/Shift}");
    await expect(canvas.getByTestId("hotkey-hits")).toHaveTextContent("1");

    // Click inside observed box -> panel stays open (re-open first since clicking input closed it).
    await userEvent.click(canvas.getByRole("button", { name: "Outside button" }));
    await expect(canvas.getByTestId("panel-state")).toHaveTextContent("open");
    const box = canvas.getByTestId("observed-box");
    await userEvent.click(box);
    await expect(canvas.getByTestId("panel-state")).toHaveTextContent("open");

    // Hover & unhover observed box.
    await userEvent.hover(box);
    await waitFor(() => expect(canvas.getByTestId("box-hover")).toHaveTextContent("true"));
    await userEvent.unhover(box);
    await waitFor(() => expect(canvas.getByTestId("box-hover")).toHaveTextContent("false"));

    // Click outside observed box -> panel closes.
    await userEvent.click(canvas.getByText("Hotkeys, Click Outside and DOM Hooks"));
    await expect(canvas.getByTestId("panel-state")).toHaveTextContent("closed");

    // Verify ResizeObserver, IntersectionObserver and useMergedRefs all worked together.
    await waitFor(() => expect(canvas.getByTestId("box-size").textContent).not.toBe("0x0"));
    await waitFor(() => expect(canvas.getByTestId("box-intersect")).toHaveTextContent("true"));
    await expect(canvas.getByTestId("box-ref")).toHaveTextContent("true");
  },
};

/** Tests declarative `useInterval` pause/resume and imperative `useTimeout` `start()`, `clear()` and `isPending`. */
export const IntervalAndTimeout: Story = {
  render: function Render() {
    const [running, setRunning] = useState(false);
    const [ticks, setTicks] = useState(0);
    const [doneCount, setDoneCount] = useState(0);

    useInterval(
      () => {
        setTicks((n) => n + 1);
      },
      running ? 40 : null,
    );

    const timeout = useTimeout(
      () => {
        setDoneCount((n) => n + 1);
      },
      60,
      { autoStart: false },
    );

    return (
      <Card padding="large" className="max-w-lg">
        <Stack gap={4}>
          <Typography variant="h3">Interval and Timeout</Typography>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="small" onClick={() => setRunning((r) => !r)}>
              {running ? "Pause interval" : "Start interval"}
            </Button>
            <span data-testid="interval-ticks" className="font-mono text-body-sm text-fg">
              {ticks}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="small" onClick={timeout.start}>
              Start timeout
            </Button>
            <Button variant="secondary" size="small" onClick={timeout.clear}>
              Clear timeout
            </Button>
            <span data-testid="timeout-pending" className="font-mono text-body-sm text-fg-secondary">
              pending:{String(timeout.isPending)}
            </span>
            <span data-testid="timeout-done" className="font-mono text-body-sm text-fg">
              done:{doneCount}
            </span>
          </div>
        </Stack>
      </Card>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("button", { name: "Start interval" }));
    await waitFor(() => expect(Number(canvas.getByTestId("interval-ticks").textContent)).toBeGreaterThanOrEqual(2));
    await userEvent.click(canvas.getByRole("button", { name: "Pause interval" }));

    await userEvent.click(canvas.getByRole("button", { name: "Start timeout" }));
    await expect(canvas.getByTestId("timeout-pending")).toHaveTextContent("pending:true");
    await waitFor(() => expect(canvas.getByTestId("timeout-done")).toHaveTextContent("done:1"));
    await expect(canvas.getByTestId("timeout-pending")).toHaveTextContent("pending:false");
  },
};
