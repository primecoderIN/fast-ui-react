import pkg from "../package.json";
import type { TenantBranding } from "@/design-system";

export const PACKAGE_NAME = pkg.name;
export const PACKAGE_VERSION = pkg.version;
export const GITHUB_URL = "https://github.com/primecoderIN/fast-ui-react";
export const NPM_URL = `https://www.npmjs.com/package/${PACKAGE_NAME}`;
export const MCP_NPM_URL = `https://www.npmjs.com/package/${PACKAGE_NAME}-mcp`;
export const STORYBOOK_URL = "./storybook/";
export const PLAYGROUND_URL = "./playground/";

export const storyUrl = (docsId: string): string => `${STORYBOOK_URL}?path=/docs/${docsId}`;

export interface BrandPreset {
  id: string;
  label: string;
  swatch: string;
  branding: TenantBranding | null;
  snippet: string;
}

export const BRAND_PRESETS: readonly BrandPreset[] = [
  {
    id: "teal",
    label: "Default Teal",
    swatch: "#00c5c1",
    branding: null,
    snippet: `<DesignSystemProvider themeMode="light" direction="ltr">`,
  },
  {
    id: "indigo",
    label: "Royal Indigo",
    swatch: "#4f46e5",
    branding: { primary: "#4f46e5", onPrimary: "#ffffff" },
    snippet: `const theme = createTheme({ branding: { primary: "#4f46e5", onPrimary: "#ffffff" } });`,
  },
  {
    id: "emerald",
    label: "Emerald Ops",
    swatch: "#059669",
    branding: { primary: "#059669", onPrimary: "#ffffff" },
    snippet: `const theme = createTheme({ branding: { primary: "#059669", onPrimary: "#ffffff" } });`,
  },
  {
    id: "rose",
    label: "Crimson Studio",
    swatch: "#e11d48",
    branding: { primary: "#e11d48", onPrimary: "#ffffff" },
    snippet: `const theme = createTheme({ branding: { primary: "#e11d48", onPrimary: "#ffffff" } });`,
  },
  {
    id: "amber",
    label: "Amber Gold",
    swatch: "#f59e0b",
    branding: { primary: "#f59e0b", onPrimary: "#111827" },
    snippet: `const theme = createTheme({ branding: { primary: "#f59e0b", onPrimary: "#111827" } });`,
  },
];

export interface PackageEntryRow {
  importPath: string;
  content: string;
  peers: string;
  guideId: string;
}

export const PACKAGE_ENTRIES: readonly PackageEntryRow[] = [
  {
    importPath: PACKAGE_NAME,
    content: "Core components, patterns, plain form fields, runtime theming & tokens",
    peers: "None (React 19 only)",
    guideId: "guides-getting-started--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/forms`,
    content: "Typed Form*Field components bound to react-hook-form",
    peers: "react-hook-form",
    guideId: "guides-forms--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/charts`,
    content: "Theme-aware Line, Area, Bar, Donut, Gauge charts & Sparkline",
    peers: "recharts",
    guideId: "guides-charts--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/editor`,
    content: "Accessible RichTextEditor with toolbar and formatting controls",
    peers: "@tiptap/core, pm, react, starter-kit",
    guideId: "guides-advanced-components--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/editor-forms`,
    content: "FormRichTextField combining the editor with react-hook-form",
    peers: "TipTap packages + react-hook-form",
    guideId: "guides-advanced-components--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/hooks`,
    content: "29 zero-dependency, React 19 & SSR-safe utility hooks (theme, disclosure, storage, hotkeys, DOM)",
    peers: "None (React 19 only)",
    guideId: "guides-hooks--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/styles.css`,
    content: "Ready-made minified stylesheet with Inter font, tokens & classes",
    peers: "None (no Tailwind needed)",
    guideId: "guides-getting-started--docs",
  },
  {
    importPath: `${PACKAGE_NAME}/foundation.css`,
    content: "Unprocessed tokens, font & base rules for apps running Tailwind CSS 4",
    peers: "None (Tailwind 4 in app)",
    guideId: "guides-theming--docs",
  },
];

export interface ComponentLink {
  name: string;
  docsId: string;
}

export interface ComponentCategory {
  id: string;
  title: string;
  countLabel: string;
  summary: string;
  guideId: string;
  items: readonly ComponentLink[];
}

export const COMPONENT_CATEGORIES: readonly ComponentCategory[] = [
  {
    id: "forms",
    title: "Forms & Inputs",
    countLabel: "Plain + Form* twins",
    summary: "Controlled inputs for any state manager, plus react-hook-form twins under /forms.",
    guideId: "guides-forms--docs",
    items: [
      { name: "TextField", docsId: "patterns-form-fields-textfield--docs" },
      { name: "PasswordField", docsId: "patterns-passwordfield--docs" },
      { name: "CurrencyField", docsId: "patterns-currencyfield--docs" },
      { name: "MaskedTextField", docsId: "patterns-maskedtextfield--docs" },
      { name: "SelectField", docsId: "patterns-form-fields-selectfield--docs" },
      { name: "CheckboxGroupField", docsId: "patterns-form-fields-checkboxgroupfield--docs" },
      { name: "CardChoice", docsId: "patterns-cardchoice--docs" },
      { name: "Chip", docsId: "components-chip--docs" },
      { name: "EditableText", docsId: "patterns-editabletext--docs" },
      { name: "Combobox", docsId: "patterns-combobox--docs" },
      { name: "MultiSelect", docsId: "patterns-multiselect--docs" },
      { name: "PhoneField", docsId: "patterns-form-fields-phonefield--docs" },
      { name: "NumberField", docsId: "patterns-numberfield--docs" },
      { name: "ColorPicker", docsId: "patterns-colorpicker--docs" },
      { name: "OtpInput", docsId: "components-otpinput--docs" },
      { name: "FileUpload", docsId: "patterns-fileupload--docs" },
      { name: "MentionsInput", docsId: "patterns-mentionsinput--docs" },
      { name: "Slider", docsId: "components-slider--docs" },
      { name: "Rating", docsId: "components-rating--docs" },
      { name: "TagsInput", docsId: "patterns-tagsinput--docs" },
      { name: "SwitchField", docsId: "patterns-form-fields-switchfield--docs" },
    ],
  },
  {
    id: "dates",
    title: "Dates & Time",
    countLabel: "Locale-ready",
    summary: "Keyboard-accessible calendars, range selection, and date-time pickers with custom labels.",
    guideId: "guides-dates-files-data--docs",
    items: [
      { name: "Calendar", docsId: "patterns-calendar--docs" },
      { name: "DateInput", docsId: "patterns-dateinput--docs" },
      { name: "TimeInput", docsId: "patterns-timeinput--docs" },
      { name: "MonthPicker", docsId: "patterns-monthpicker--docs" },
      { name: "YearPicker", docsId: "patterns-yearpicker--docs" },
      { name: "DateRangePicker", docsId: "patterns-daterangepicker--docs" },
      { name: "DateTimePicker", docsId: "patterns-datetimepicker--docs" },
      { name: "FormDateRangeField", docsId: "patterns-form-fields-formdaterangefield--docs" },
      { name: "FormDateTimeField", docsId: "patterns-formdatetimefield--docs" },
    ],
  },
  {
    id: "overlays",
    title: "Overlays & Popups",
    countLabel: "Focus-managed",
    summary: "Dialogs, drawers, menus, command palettes, and guided tours powered by Base UI portals.",
    guideId: "guides-advanced-components--docs",
    items: [
      { name: "Dialog", docsId: "patterns-dialog--docs" },
      { name: "Drawer", docsId: "patterns-drawer--docs" },
      { name: "Popover", docsId: "components-popover--docs" },
      { name: "Popconfirm", docsId: "patterns-popconfirm--docs" },
      { name: "Tooltip", docsId: "components-tooltip--docs" },
      { name: "Menu", docsId: "components-menu--docs" },
      { name: "ContextMenu", docsId: "components-contextmenu--docs" },
      { name: "CommandPalette", docsId: "patterns-commandpalette--docs" },
      { name: "Tour", docsId: "patterns-tour--docs" },
    ],
  },
  {
    id: "data",
    title: "Data Display",
    countLabel: "Tables, trees & stats",
    summary: "Sortable, selectable, expandable tables alongside structured cards, stats, and timelines.",
    guideId: "guides-dates-files-data--docs",
    items: [
      { name: "DataTable", docsId: "patterns-datatable--docs" },
      { name: "TreeTable", docsId: "patterns-treetable--docs" },
      { name: "VirtualList", docsId: "patterns-virtuallist--docs" },
      { name: "ReorderList", docsId: "patterns-reorderlist--docs" },
      { name: "ImageLightbox", docsId: "patterns-imagelightbox--docs" },
      { name: "Table", docsId: "components-table--docs" },
      { name: "Card", docsId: "patterns-card-card--docs" },
      { name: "Stat", docsId: "patterns-stat--docs" },
      { name: "TreeView", docsId: "patterns-treeview--docs" },
      { name: "Timeline", docsId: "patterns-timeline--docs" },
      { name: "DescriptionList", docsId: "patterns-descriptionlist--docs" },
      { name: "List", docsId: "patterns-list--docs" },
      { name: "Avatar", docsId: "components-avatar--docs" },
      { name: "AvatarGroup", docsId: "components-avatargroup--docs" },
      { name: "Image", docsId: "components-image--docs" },
      { name: "AspectRatio", docsId: "components-aspectratio--docs" },
      { name: "Indicator", docsId: "components-indicator--docs" },
      { name: "StatusBadge", docsId: "components-statusbadge--docs" },
      { name: "Skeleton", docsId: "components-skeleton--docs" },
      { name: "Carousel", docsId: "patterns-carousel--docs" },
      { name: "QRCode", docsId: "patterns-qrcode--docs" },
    ],
  },
  {
    id: "layout",
    title: "Layout & Navigation",
    countLabel: "RTL-mirrored",
    summary: "Application framing, collapsible sidebars, resizable split panes, tabs, and steppers.",
    guideId: "guides-layout-and-navigation--docs",
    items: [
      { name: "AppShell", docsId: "patterns-appshell--docs" },
      { name: "SideNav", docsId: "patterns-sidenav--docs" },
      { name: "NavigationMenu", docsId: "patterns-navigationmenu--docs" },
      { name: "Menubar", docsId: "patterns-menubar--docs" },
      { name: "Tabs", docsId: "components-tabs--docs" },
      { name: "Breadcrumbs", docsId: "patterns-breadcrumbs--docs" },
      { name: "Pagination", docsId: "patterns-pagination--docs" },
      { name: "Stepper", docsId: "patterns-stepper--docs" },
      { name: "ResizablePanels", docsId: "patterns-resizablepanels--docs" },
      { name: "Stack", docsId: "components-stack--docs" },
      { name: "Grid", docsId: "components-grid--docs" },
      { name: "Container", docsId: "components-container--docs" },
    ],
  },
  {
    id: "feedback",
    title: "Feedback & Actions",
    countLabel: "Live-region safe",
    summary: "Buttons, segmented controls, live alerts, toasts, loading indicators, and empty states.",
    guideId: "guides-accessibility--docs",
    items: [
      { name: "Button", docsId: "components-button--docs" },
      { name: "ButtonGroup", docsId: "components-buttongroup--docs" },
      { name: "SegmentedControl", docsId: "components-segmentedcontrol--docs" },
      { name: "Alert", docsId: "patterns-alert--docs" },
      { name: "Toast", docsId: "components-toast--docs" },
      { name: "EmptyState", docsId: "patterns-emptystate--docs" },
      { name: "Result", docsId: "patterns-result--docs" },
      { name: "NotificationList", docsId: "patterns-notificationlist--docs" },
      { name: "LoadingOverlay", docsId: "patterns-loadingoverlay--docs" },
      { name: "ProgressBar", docsId: "components-progressbar--docs" },
      { name: "ProgressCircle", docsId: "components-progresscircle--docs" },
      { name: "Spinner", docsId: "components-spinner--docs" },
      { name: "Tag", docsId: "components-tag--docs" },
    ],
  },
  {
    id: "charts",
    title: "Charts (/charts)",
    countLabel: "Screen-reader tables",
    summary: "Recharts wrappers that inherit --fast-chart-* tokens and expose an accessible data table.",
    guideId: "guides-charts--docs",
    items: [
      { name: "LineChart", docsId: "patterns-charts-linechart--docs" },
      { name: "AreaChart", docsId: "patterns-charts-areachart--docs" },
      { name: "BarChart", docsId: "patterns-charts-barchart--docs" },
      { name: "DonutChart", docsId: "patterns-charts-donutchart--docs" },
      { name: "GaugeChart", docsId: "patterns-charts-gaugechart--docs" },
      { name: "Sparkline", docsId: "patterns-charts-sparkline--docs" },
    ],
  },
  {
    id: "rich",
    title: "Rich Content & Editor",
    countLabel: "TipTap under /editor",
    summary: "Full rich-text editing isolated to /editor, plus copyable code snippets and key caps.",
    guideId: "guides-advanced-components--docs",
    items: [
      { name: "RichTextEditor", docsId: "patterns-richtexteditor--docs" },
      { name: "FormRichTextField", docsId: "patterns-form-fields-formrichtextfield--docs" },
      { name: "CodeSnippet", docsId: "components-codesnippet--docs" },
      { name: "CodeBlock", docsId: "patterns-codeblock--docs" },
      { name: "Kbd", docsId: "components-kbd--docs" },
      { name: "Watermark", docsId: "components-watermark--docs" },
      { name: "Highlight", docsId: "components-highlight--docs" },
      { name: "Sensitive", docsId: "components-sensitive--docs" },
      { name: "Affix", docsId: "components-affix--docs" },
      { name: "BackToTop", docsId: "components-backtotop--docs" },
      { name: "TransferList", docsId: "patterns-transferlist--docs" },
      { name: "Cascader", docsId: "patterns-cascader--docs" },
    ],
  },
  {
    id: "ai",
    title: "AI & Chat Interfaces",
    countLabel: "Streaming & traces",
    summary:
      "Role-aware chat bubbles, scrollable log viewports, auto-growing prompt composers, suggestions, and reasoning traces.",
    guideId: "guides-advanced-components--docs",
    items: [
      { name: "MessageBubble", docsId: "patterns-messagebubble--docs" },
      { name: "MessageScroller", docsId: "patterns-messagescroller--docs" },
      { name: "PromptInput", docsId: "patterns-promptinput--docs" },
      { name: "PromptSuggestions", docsId: "patterns-promptsuggestions--docs" },
      { name: "Trace", docsId: "patterns-trace--docs" },
      { name: "CodeBlock", docsId: "patterns-codeblock--docs" },
    ],
  },
  {
    id: "hooks",
    title: "React Hooks (/hooks)",
    countLabel: "29 zero-dep hooks",
    summary: "SSR-safe hooks for theme context, overlays, debounce, Web Storage, breakpoints, hotkeys, DOM and timers.",
    guideId: "guides-hooks--docs",
    items: [
      { name: "useTheme", docsId: "guides-hooks--docs" },
      { name: "useDisclosure", docsId: "guides-hooks--docs" },
      { name: "useControllableState", docsId: "guides-hooks--docs" },
      { name: "useDebouncedValue", docsId: "guides-hooks--docs" },
      { name: "useLocalStorage", docsId: "guides-hooks--docs" },
      { name: "useClipboard", docsId: "guides-hooks--docs" },
      { name: "useBreakpoint", docsId: "guides-hooks--docs" },
      { name: "useHotkeys", docsId: "guides-hooks--docs" },
      { name: "useClickOutside", docsId: "guides-hooks--docs" },
      { name: "useElementSize", docsId: "guides-hooks--docs" },
      { name: "useIntersectionObserver", docsId: "guides-hooks--docs" },
      { name: "useHydrated", docsId: "guides-hooks--docs" },
    ],
  },
  {
    id: "foundations",
    title: "Foundations & Guides",
    countLabel: "22 docs pages",
    summary: "Every design token, colour ramp, icon, architecture note, and Playwright testing guide.",
    guideId: "introduction--docs",
    items: [
      { name: "Getting started", docsId: "guides-getting-started--docs" },
      { name: "Next.js", docsId: "guides-nextjs--docs" },
      { name: "Theming & tokens", docsId: "guides-theming--docs" },
      { name: "Colors", docsId: "foundations-colors--docs" },
      { name: "Typography", docsId: "foundations-typography--docs" },
      { name: "Branding", docsId: "foundations-branding--docs" },
      { name: "Accessibility", docsId: "guides-accessibility--docs" },
      { name: "Testing", docsId: "testing--docs" },
    ],
  },
];

export const CODE_QUICK_START = `// 1. Import the ready-made stylesheet once at your app entry.
import "@primecoderin/fast-ui-react/styles.css";

// 2. Wrap your app in DesignSystemProvider (theme, direction, branding, toasts).
import { Button, DesignSystemProvider, TextField } from "@primecoderin/fast-ui-react";
import { useState } from "react";

export function App() {
  const [name, setName] = useState("");
  return (
    <DesignSystemProvider themeMode="light" direction="ltr">
      <TextField label="Workspace name" value={name} onValueChange={setName} />
      <Button variant="primary">Create workspace</Button>
    </DesignSystemProvider>
  );
}`;

export const CODE_THEMING = `import { createTheme, DesignSystemProvider } from "@primecoderin/fast-ui-react";

// One call re-brands primary fills, tints, focus rings, and chart series at runtime.
const acmeTheme = createTheme({
  branding: { primary: "#4f46e5", onPrimary: "#ffffff" },
  tokens: { "radius-md": "10px", "font-family": "Inter, sans-serif" },
  light: { surface: "#ffffff" },
  dark: { surface: "#171824" },
});

export function TenantApp({ children }: { children: React.ReactNode }) {
  return (
    <DesignSystemProvider themeMode="system" direction="ltr" theme={acmeTheme}>
      {children}
    </DesignSystemProvider>
  );
}`;

export const CODE_NEXTJS_TAILWIND = `/* app/globals.css — for apps that already run Tailwind CSS 4 */
@import "tailwindcss";
@import "@primecoderin/fast-ui-react/foundation.css";

/* Scan the installed package so Tailwind includes its utilities once. */
@source "../node_modules/@primecoderin/fast-ui-react/dist";`;

export const CODE_MCP_CLAUDE = `claude mcp add fast-ui -- npx -y @primecoderin/fast-ui-react-mcp`;

export const CODE_MCP_CURSOR = `{
  "mcpServers": {
    "fast-ui": {
      "command": "npx",
      "args": ["-y", "@primecoderin/fast-ui-react-mcp"]
    }
  }
}`;

export const CODE_MCP_VSCODE = `{
  "servers": {
    "fast-ui": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@primecoderin/fast-ui-react-mcp"]
    }
  }
}`;

export const CODE_LLMS_TXT = `# Included directly inside node_modules (zero network needed):
node_modules/@primecoderin/fast-ui-react/llms.txt
node_modules/@primecoderin/fast-ui-react/llms-full.txt

# Or fetch directly from GitHub Pages:
https://primecoderin.github.io/fast-ui-react/llms.txt`;

export interface ComparisonRow {
  library: string;
  difference: string;
}

export const COMPARISONS: readonly ComparisonRow[] = [
  {
    library: "shadcn/ui",
    difference:
      "shadcn/ui copies component source into your repo for you to own and maintain. fast-ui-react is a versioned package you upgrade, with one cohesive token system across all 182 components.",
  },
  {
    library: "MUI & Chakra UI",
    difference:
      "Style through a CSS-in-JS runtime (Emotion) by default. fast-ui-react ships static CSS on Tailwind CSS 4 with zero runtime style engine.",
  },
  {
    library: "Mantine",
    difference:
      "Closest in breadth (forms, dates, charts, editor). Mantine has a larger ecosystem and hook set; fast-ui-react is built on Tailwind CSS 4 + Base UI and automatically tests every story in Light, Dark, and RTL.",
  },
  {
    library: "HeroUI & Radix Themes",
    difference:
      "Also Tailwind-era libraries using React Aria or Radix primitives; fast-ui-react builds on Base UI with zero built-in text and runtime multi-tenant theming.",
  },
];

export const MCP_TOOLS = [
  { name: "get_overview", desc: "Install, setup, and entry guide" },
  { name: "list_exports", desc: "All components, hooks, functions & types" },
  { name: "get_export", desc: "Full props table, types, defaults & JSDoc" },
  { name: "get_examples", desc: "Tested Storybook usage for any component" },
  { name: "list_tokens", desc: "Every --fast-* token with light/dark/RTL values" },
  { name: "list_guides / get_guide", desc: "22 guides covering Next.js, theming, forms, hooks & a11y" },
  { name: "search_docs", desc: "Keyword search across exports, tokens & guides" },
] as const;

export const PLAYGROUND_CHART_DATA = [
  { month: "Jan", active: 420, deployments: 140 },
  { month: "Feb", active: 540, deployments: 190 },
  { month: "Mar", active: 610, deployments: 230 },
  { month: "Apr", active: 780, deployments: 310 },
  { month: "May", active: 890, deployments: 365 },
  { month: "Jun", active: 1040, deployments: 440 },
] as const;
